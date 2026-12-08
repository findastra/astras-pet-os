# The box a timed tool's run goes in, on Windows (card 511, finding E4; Codex's review of hub #618, rounds 1 and 2).
# Stopping a program on Windows does not stop the programs it started, and Node's own job, which ends a Node program's
# children with it, lets their children leave (git under PowerShell, Edge's helpers). So each run of a timed tool goes
# in a box of its own: a Windows job object that nothing in it may leave. Every process the run starts, and every
# process those start, is in the box, and Windows keeps that list itself; nothing here guesses it from process numbers.
# Closing the box ends every process in it.
#   The timed tools (scripts/timed-tools-20261207.mjs) start this script for each run, with node.exe and the gate
#   (scripts/timed-tools-gate-20261207.mjs), and write the run on its first line in, as JSON. This script makes the
#   box, starts the gate, puts the gate in the box, and only then hands it the run, so nothing of the run starts outside
#   the box. It says what happens in JSON lines out: "started"; then "ended" (the tool ended by itself, with its exit
#   code) or "stopped" (it was asked to stop), each with how many of the run's processes were left in the box and had
#   to be stopped ("left") and how many are still there ("still"); then "empty" if "still" was not 0. A line "stop" in
#   stops the run. When its input closes (the helper ended), it stops the run and ends. When this script ends, however
#   it ends, Windows closes the box, and every process still in it ends too: it holds the only handle to the box.
# Developer term: a supervisor holding a Windows job object (JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE, no breakaway).
# Windows PowerShell 5.1 and the .NET Framework only, nothing to install. Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
param([Parameter(Mandatory = $true)][string]$Node, [Parameter(Mandatory = $true)][string]$Gate)
$ErrorActionPreference = 'Stop'
# A locked-down PowerShell refuses Add-Type: say so, and run nothing.
if ($ExecutionContext.SessionState.LanguageMode -ne 'FullLanguage') {
  [Console]::Error.WriteLine("timed-tools box: PowerShell is locked down on this PC ($($ExecutionContext.SessionState.LanguageMode)), so the run's box cannot be made and the run did not start")
  exit 3
}
try {
  Add-Type -TypeDefinition @'
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

public static class TimedToolsBox {
  const uint KillOnJobClose = 0x2000, DieOnUnhandledException = 0x400;
  const int BasicAccounting = 1, ExtendedLimits = 9;
  const int GraceMs = 2000, StopWaitMs = 15000;

  [StructLayout(LayoutKind.Sequential)] struct BasicLimits { public long PerProcessUserTimeLimit, PerJobUserTimeLimit; public uint LimitFlags; public UIntPtr MinimumWorkingSetSize, MaximumWorkingSetSize; public uint ActiveProcessLimit; public UIntPtr Affinity; public uint PriorityClass, SchedulingClass; }
  [StructLayout(LayoutKind.Sequential)] struct IoCounters { public ulong ReadOperationCount, WriteOperationCount, OtherOperationCount, ReadTransferCount, WriteTransferCount, OtherTransferCount; }
  [StructLayout(LayoutKind.Sequential)] struct Limits { public BasicLimits Basic; public IoCounters Io; public UIntPtr ProcessMemoryLimit, JobMemoryLimit, PeakProcessMemoryUsed, PeakJobMemoryUsed; }
  [StructLayout(LayoutKind.Sequential)] struct Accounting { public long TotalUserTime, TotalKernelTime, ThisPeriodTotalUserTime, ThisPeriodTotalKernelTime; public uint TotalPageFaultCount, TotalProcesses, ActiveProcesses, TotalTerminatedProcesses; }

  [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)] static extern IntPtr CreateJobObjectW(IntPtr attributes, string name);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool SetInformationJobObject(IntPtr job, int infoClass, ref Limits info, int length);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool QueryInformationJobObject(IntPtr job, int infoClass, out Accounting info, int length, IntPtr returnLength);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool AssignProcessToJobObject(IntPtr job, IntPtr process);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool TerminateJobObject(IntPtr job, uint exitCode);
  [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr GetStdHandle(int which);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool SetHandleInformation(IntPtr handle, uint mask, uint flags);

  static volatile bool stopAsked, helperGone;

  // One line out, JSON in plain ASCII, so no code page can change it. A helper that is gone hears nothing.
  static void Say(string json) { try { Console.Out.WriteLine(json); Console.Out.Flush(); } catch { } }
  static string Text(string s) {
    var b = new StringBuilder("\"");
    foreach (char c in s ?? "") {
      if (c == '"' || c == '\\') b.Append('\\').Append(c);
      else if (c < 0x20 || c > 0x7e) b.Append("\\u").Append(((int)c).ToString("x4"));
      else b.Append(c);
    }
    return b.Append('"').ToString();
  }
  static int Failed(string why) { Say("{\"box\":\"failed\",\"why\":" + Text(why) + "}"); return 1; }
  static string Win32(string what, int error) { return what + " (" + new System.ComponentModel.Win32Exception(error).Message + ")"; }

  // How many of the run's processes are in the box now; -1 when Windows will not say (then nothing counts as empty).
  static long Active(IntPtr job) {
    Accounting a;
    return QueryInformationJobObject(job, BasicAccounting, out a, Marshal.SizeOf(typeof(Accounting)), IntPtr.Zero) ? (long)a.ActiveProcesses : -1;
  }
  // Waits up to `ms` for the box to be empty; says how many are still in it.
  static long Settle(IntPtr job, int ms) {
    var clock = Stopwatch.StartNew();
    long n = Active(job);
    while (n != 0 && clock.ElapsedMilliseconds < ms) { Thread.Sleep(50); n = Active(job); }
    return n;
  }

  // Lines in: "stop" asks the run to stop; the end of the input means the helper is gone.
  static void Listen() {
    try { string line; while ((line = Console.In.ReadLine()) != null) { if (line.Trim() == "stop") stopAsked = true; } } catch { }
    helperGone = true;
  }

  public static int Run(string node, string gate) {
    // This script's own input, output and error are the helper's: the gate must not hold them open.
    foreach (int which in new[] { -10, -11, -12 }) { IntPtr h = GetStdHandle(which); if (h != IntPtr.Zero && h != new IntPtr(-1)) SetHandleInformation(h, 1, 0); }
    string run = Console.In.ReadLine();
    if (string.IsNullOrEmpty(run)) return Failed("no run was given");

    // The box: when its last handle closes, Windows ends every process in it; nothing in it may leave it.
    IntPtr job = CreateJobObjectW(IntPtr.Zero, null);
    if (job == IntPtr.Zero) return Failed(Win32("Windows would not make the box", Marshal.GetLastWin32Error()));
    var limits = new Limits();
    limits.Basic.LimitFlags = KillOnJobClose | DieOnUnhandledException;
    if (!SetInformationJobObject(job, ExtendedLimits, ref limits, Marshal.SizeOf(typeof(Limits)))) return Failed(Win32("Windows would not set up the box", Marshal.GetLastWin32Error()));

    // The gate starts and waits for its run, which it is given only once it is in the box.
    var start = new ProcessStartInfo(node, "\"" + gate + "\"") { UseShellExecute = false, CreateNoWindow = true, RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true, StandardErrorEncoding = Encoding.UTF8 };
    Process p;
    try { p = Process.Start(start); } catch (Exception e) { return Failed("the gate could not start: " + e.Message); }
    p.OutputDataReceived += (s, e) => { };
    p.ErrorDataReceived += (s, e) => { if (e.Data != null) Console.Error.WriteLine("timed-tools gate: " + e.Data); };
    p.BeginOutputReadLine();
    p.BeginErrorReadLine();
    if (!AssignProcessToJobObject(job, p.Handle)) {
      int error = Marshal.GetLastWin32Error();
      try { p.Kill(); } catch { } // it was waiting for its run, so it had started nothing
      return Failed(Win32("the run could not be put in its box", error));
    }
    byte[] bytes = Encoding.ASCII.GetBytes(run + "\n");
    try { p.StandardInput.BaseStream.Write(bytes, 0, bytes.Length); p.StandardInput.Close(); } catch { } // ended already: its end says so
    Say("{\"box\":\"started\",\"gate\":" + p.Id + "}");
    new Thread(Listen) { IsBackground = true }.Start();

    bool ended = false;
    int code = 0;
    while (!ended && !stopAsked && !helperGone) { if (p.WaitForExit(200)) { ended = true; code = p.ExitCode; } }
    long left, still;
    if (ended) {
      // The tool ended by itself. What it started gets a moment to end too (Edge's helpers, a console host); the rest
      // is stopped, so the next run never meets this one's leftovers.
      left = Settle(job, GraceMs);
      if (left != 0) TerminateJobObject(job, 1);
      still = left == 0 ? 0 : Settle(job, StopWaitMs);
      Say("{\"box\":\"ended\",\"code\":" + code + ",\"left\":" + left + ",\"still\":" + still + "}");
    } else {
      left = Active(job);
      TerminateJobObject(job, 1);
      still = Settle(job, StopWaitMs);
      Say("{\"box\":\"stopped\",\"left\":" + left + ",\"still\":" + still + "}");
    }
    // Some of it would not stop: keep stopping it, and say when nothing is left. Without a helper there is no one to
    // tell, and ending this script closes the box, which ends what is in it.
    if (still != 0) {
      while (!helperGone) {
        TerminateJobObject(job, 1);
        if (Settle(job, 1000) == 0) { Say("{\"box\":\"empty\"}"); break; }
      }
    }
    return 0;
  }
}
'@
} catch {
  [Console]::Error.WriteLine("timed-tools box: the box keeper could not be built here, so the run did not start: $($_.Exception.Message)")
  exit 3
}
exit [TimedToolsBox]::Run($Node, $Gate)
