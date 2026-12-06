// Local companion interfaces for Astra's PetOS. OpenAI Codex (GPT-6), 2026-10-08.
// Existing applications are copied separately; this builds only the browser companions below.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { allPets, moodKey, ORDER } from './farmer-rounds-20261009.mjs';
import { ownerOf } from './farm-owner-20261020.mjs';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const registry = JSON.parse(readFileSync('pets.json', 'utf8'));
const art = JSON.parse(readFileSync('art/frames/index.json', 'utf8'));
// The manager is the Farmer's desk; the pet is found by role, never by repo name. Its file name and browser-storage key
// use the hub's name since 2026-10-25 (Astra: no old name anywhere); notes saved under the earlier key move over once.
export const configs = [
  { repo: 'astras-pet-os', host: true, type: 'manager', title: "Astra's PetOS", subtitle: 'The Farmer’s desk', lead: 'Open your apps, review what needs attention, and keep a small follow-up list.', accent: '#dbe870', limit: 'App availability comes from the registry. Follow-up flags are your personal notes.' },
  { repo: 'api-fairy', type: 'keys', title: 'API Fairy', subtitle: 'Key metadata notebook', lead: 'Remember where a key lives, what uses it, and when you want to review it.', accent: '#c8a1f4', limit: 'Store names and locations only. This browser notebook does not read or watch your keys. The existing Windows app provides that separate functionality.' },
  { repo: 'learn-python', type: 'python', title: 'Python Panther', subtitle: 'A small practice desk', lead: 'Read a tiny Python example, predict its output, then check your answer.', accent: '#c7df66', limit: 'These exercises check expected answers locally. This page does not execute Python code.' },
  { repo: 'the-astral-plane', file: 'vrchat-ai-astra', type: 'vrchat', title: 'Astra Wisp', subtitle: 'VRChat AI Astra · readiness desk', lead: 'Prepare an embodiment session and keep track of the steps you have actually checked.', accent: '#acb2ff', limit: 'The existing AI Astra app runs through Electron and Python. This browser companion does not connect to the backend, change learned memory, or send VRChat messages.' },
  { repo: 'file-master', type: 'files', title: 'File Master', subtitle: 'Review a cleanup plan', lead: 'Import the scanner’s plan.csv, inspect each proposed action, and export your approval choices.', accent: '#efbf7b', limit: 'This reviewer never moves, renames, or deletes files. Changes happen only when you separately run the existing File Master tools.' },
  { repo: 'discord-tower', file: 'findastra-discord-presence', type: 'discord', title: 'Discord Damsel', subtitle: 'Your presence control room', lead: 'Open the installed OpenAI or Anthropic companion, and keep a short setup checklist.', accent: '#bcb9ff', limit: 'The two existing controllers run on your own PC. This hub does not start them or change Discord activity by itself.' },
  { repo: 'paper-girl', type: 'paper', title: 'Paper Girl', subtitle: 'Your daily science rabbit hole', lead: 'The original science-discovery desk is available below.', accent: '#dfa7c1', live: 'https://findastra.github.io/paper-girl/', limit: 'The original app needs an internet connection. This package preserves its live interface instead of substituting a new reading app.' },
];

function clientMain() {
  const cfg = window.APP_CONFIG, main = document.querySelector('main'), feedback = document.querySelector('#feedback');
  const key = 'astras-pet-os:' + cfg.repo + ':interface:v1';
  let state = { rows: [], checks: {}, notes: '', solved: [], flags: {} }, editing = null;
  try { const before = key.replace('astras-pet-os:', 'astras-pet-apps:'); if (!localStorage.getItem(key) && localStorage.getItem(before)) { localStorage.setItem(key, localStorage.getItem(before)); localStorage.removeItem(before); } } catch {}
  try { const found = JSON.parse(localStorage.getItem(key)); if (found && typeof found === 'object') state = { ...state, ...found }; } catch {}
  const h = (tag, text, cls, parent) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; if (parent) parent.append(e); return e; };
  const say = (message) => { feedback.textContent = message; };
  const save = () => { try { localStorage.setItem(key, JSON.stringify(state)); say('Saved in this browser.'); } catch { say('Browser storage is unavailable. Export your work before closing this page.'); } };
  const link = (parent, label, url, cls = 'button secondary') => { const a = h('a', label, cls, parent); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
  const button = (parent, label, click, cls = '') => { const b = h('button', label, cls, parent); b.type = 'button'; b.onclick = click; return b; };
  const card = (title, description) => { const box = h('section', undefined, 'card', main); h('h2', title, '', box); if (description) h('p', description, 'muted', box); return box; };
  const dated = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map((x) => [x.type, x.value])); return p.year + p.month + p.day; };
  const download = (contents, extension = 'json', name = cfg.repo) => { const url = URL.createObjectURL(new Blob([contents], { type: extension === 'csv' ? 'text/csv' : 'text/plain' })); const a = document.createElement('a'); a.href = url; a.download = name + '-' + dated() + '.' + extension; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
  const field = (parent, label, name, options) => { const wrap = h('label', label, '', parent); const input = h(options ? 'select' : name === 'notes' ? 'textarea' : 'input', undefined, '', wrap); input.name = name; if (options) for (const value of options) { const o = h('option', value, '', input); o.value = value; } return input; };
  const toolbar = h('div', undefined, 'toolbar', document.querySelector('header'));
  button(toolbar, 'Export local notes', () => download(JSON.stringify({ app: cfg.repo, exported: new Date().toISOString(), ...state }, null, 2)), 'secondary');
  link(toolbar, 'Source repository', 'https://github.com/' + cfg.owner + '/' + cfg.repo);
  const notesCard = () => { const box = card('Session notes', 'Keep the next useful step close to the work.'); const n = field(box, 'Notes', 'notes'); n.value = state.notes; n.onchange = () => { state.notes = n.value; save(); }; };
  const checklist = (title, items) => { const box = card(title, 'Check a step after you have verified it yourself.'); for (const [id, text] of items.entries()) { const row = h('label', undefined, 'check', box); const input = h('input', undefined, '', row); input.type = 'checkbox'; input.checked = state.checks[id] === true; h('span', text, '', row); input.onchange = () => { state.checks[id] = input.checked; save(); }; } return box; };

  if (cfg.type === 'manager') {
    // The Farmer's latest round (status/pets-status.json): who needs Astra, and every pet's mood key. Claude Opus 5.5, 2026-10-09.
    const st = cfg.status || { pets: {}, needs_astra: [] }, nowIso = new Date().toISOString();
    const needBox = card('Needs you', st.updated ? 'From the Farmer\'s round on ' + st.updated.slice(0, 10) + '. A pet is curious when it needs your OK or your input.' : 'The Farmer has not done a round yet.');
    if (!(st.needs_astra || []).length) h('p', st.updated ? 'Nobody needs you right now.' : 'No round yet.', 'muted', needBox);
    for (const n of st.needs_astra || []) { const row = h('p', undefined, 'need', needBox); h('strong', n.pet + ': ', '', row); h('span', n.need, '', row); row.append(' '); link(row, 'Repo', 'https://github.com/' + ((cfg.owners || {})[n.repo] || cfg.owner) + '/' + n.repo, 'inline'); }
    const keyBox = card('Mood key', 'What each face means for each pet, and how each one is right now.');
    const pick = h('select', undefined, 'key-pick', h('label', 'Pet', '', keyBox));
    for (const p of cfg.everyone) { const o = h('option', p.pet + (p.stage === 'pipeline' ? ' (pipeline)' : ''), '', pick); o.value = p.repo; }
    const now = h('p', undefined, 'key-now', keyBox), keyGrid = h('div', undefined, 'key-grid', keyBox);
    const showKey = () => {
      const p = cfg.everyone.find((x) => x.repo === pick.value), s = st.pets[p.repo], mood = s ? (s.mood === 'happy' && Date.parse(nowIso) - Date.parse(s.checked) > 864e5 ? 'sleep' : s.mood) : 'sleep';
      now.textContent = p.pet + ' is ' + mood + (s ? ': “' + s.says + '”' + (s.checked ? ' (checked ' + s.checked.slice(0, 10) + ')' : '') : ': not checked yet.') + ' Checks ' + p.audit.subject + ', ' + p.audit.cadence + '.';
      keyGrid.replaceChildren();
      for (const m of cfg.order) {
        const cell = h('div', undefined, 'key-cell' + (m === mood ? ' on' : ''), keyGrid);
        if (p.frames && p.frames[m]) { const img = h('img', undefined, '', cell); img.src = p.frames[m]; img.alt = p.pet + ' ' + m; img.width = 64; img.height = 64; }
        else h('div', '·', 'key-noart', cell);
        h('strong', m, '', cell); h('span', p.key[m], '', cell);
      }
    };
    pick.onchange = showKey; showKey();
    const box = card('All ' + cfg.pets.length + ' apps', 'Each card opens that pet\'s pet program; its page has a button for today\'s app.');
    const search = field(box, 'Find an app', 'search'); search.type = 'search';
    const grid = h('div', undefined, 'app-grid', box);
    const render = () => { grid.replaceChildren(); for (const pet of cfg.pets.filter((p) => (p.pet + ' ' + p.job).toLowerCase().includes(search.value.toLowerCase()))) {
      const tile = h('article', undefined, 'app-tile', grid); h('h3', pet.pet, '', tile); h('p', pet.job, 'muted', tile);
      h('p', pet.published ? (pet.visibility === 'private' ? 'Private repository' : 'Public repository') : 'Repository pending', 'badge', tile);
      const url = pet.interface_url || (pet.repo + '-20261008.html');
      // One click always points to the pet program page (Astra, 2026-10-19).
      link(tile, 'Pet Program', /^https?:/.test(url) ? url : url.replace(/^apps\//, ''));
      const follow = h('label', undefined, 'check', tile), input = h('input', undefined, '', follow); input.type = 'checkbox'; input.checked = state.flags[pet.repo] === true; h('span', 'Needs my attention', '', follow); input.onchange = () => { state.flags[pet.repo] = input.checked; save(); };
    } }; search.oninput = render; render(); notesCard();
    const desktop = card('Desktop pets on Windows', 'Install Astra\x27s PetOS with the installer from its latest release: your pets then live on your Windows desktop.');
    h('code', 'Start menu > Astra\x27s PetOS', '', desktop); h('p', 'Double-click the desktop Farmer to open this desk. Browser pages cannot start a Windows program by themselves.', 'muted', desktop);
  }

  if (cfg.type === 'keys') {
    const editor = card('Add a key reference', 'Use a variable name or a nickname, never the key value.');
    const form = h('form', undefined, 'form-grid', editor);
    const inputs = {
      title: field(form, 'Nickname or variable name', 'title'),
      provider: field(form, 'Provider', 'provider', ['OpenAI', 'Anthropic', 'GitHub', 'Other']),
      location: field(form, 'Where it is stored', 'location'),
      uses: field(form, 'What uses it', 'uses'),
      review: field(form, 'Review date', 'review'),
      status: field(form, 'Review status', 'status', ['Not reviewed', 'Reviewed', 'Review soon']),
    };
    inputs.title.required = true; inputs.review.type = 'date';
    const submit = h('button', 'Save reference', '', form); submit.type = 'submit';
    const box = card('Key references', 'This list contains metadata you entered, not detected credentials.');
    const list = h('div', undefined, '', box);
    function render() { list.replaceChildren(); if (!state.rows.length) h('p', 'No references yet. Add the first one above.', 'empty', list); for (const row of state.rows) {
      const tile = h('article', undefined, 'record', list); h('h3', row.title, '', tile); h('p', [row.provider, row.location, row.uses].filter(Boolean).join(' · '), 'muted', tile); h('p', row.status + (row.review ? ' · review ' + row.review : ''), 'badge', tile);
      button(tile, 'Edit', () => { editing = row.id; for (const [name, input] of Object.entries(inputs)) input.value = row[name] || ''; inputs.title.focus(); }, 'secondary');
      button(tile, 'Remove reference', () => { state.rows = state.rows.filter((r) => r.id !== row.id); save(); render(); }, 'quiet');
    } }
    form.onsubmit = (e) => { e.preventDefault(); const row = Object.fromEntries(new FormData(form)); if (/(?:sk-|ghp_|github_pat_|AIza)[A-Za-z0-9_-]{15,}|\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\./.test(JSON.stringify(row))) { say('A field looks like a credential. Remove the value and save only its name or location.'); return; } row.id = editing || String(Date.now()); state.rows = state.rows.filter((r) => r.id !== row.id); state.rows.push(row); editing = null; form.reset(); save(); render(); };
    render(); const native = card('Open the Windows app', 'The existing API Fairy desktop app watches configured locations and opens its own dashboard.'); h('code', 'Start API Fairy.cmd', '', native); h('p', 'Run the launcher in your API Fairy checkout. Browser security keeps this page from launching a local executable automatically.', 'muted', native);
  }

  if (cfg.type === 'python') {
    const exercises = [
      { topic: 'Variables', code: 'pet = "Panther"\nprint(pet)', answer: 'Panther', why: 'print shows the value stored in pet, without the quote marks.' },
      { topic: 'Arithmetic', code: 'print(7 // 2)', answer: '3', why: '// performs floor division. Seven divided by two rounds down to three.' },
      { topic: 'Lists', code: 'pets = ["Ghost", "Parrot", "Chip"]\nprint(pets[1])', answer: 'Parrot', why: 'Python list positions start at zero, so position one is the second item.' },
      { topic: 'Strings', code: 'print("mint".upper())', answer: 'MINT', why: 'upper returns an uppercase version of the string.' },
      { topic: 'Loops', code: 'for n in range(3):\n    print(n)', answer: '0\n1\n2', why: 'range(3) supplies zero, one, and two, with one print per line.' },
      { topic: 'Functions', code: 'def double(n):\n    return n * 2\nprint(double(6))', answer: '12', why: 'The function returns six multiplied by two.' },
    ];
    const box = card('Predict the output', 'Type exactly what the example prints.'); const select = field(box, 'Exercise', 'exercise', exercises.map((q, i) => String(i + 1) + ' · ' + q.topic)); const code = h('pre', '', '', box), answer = field(box, 'Your expected output', 'notes'), result = h('p', '', 'result', box), progress = h('p', '', 'badge', box);
    const update = () => { code.textContent = exercises[select.selectedIndex].code; answer.value = ''; result.textContent = ''; progress.textContent = state.solved.length + ' of ' + exercises.length + ' completed'; };
    button(box, 'Check answer', () => { const i = select.selectedIndex, q = exercises[i]; const ok = answer.value.trim().replace(/\r/g, '') === q.answer; result.textContent = (ok ? 'Correct. ' : 'Try again. ') + q.why; if (ok && !state.solved.includes(i)) { state.solved.push(i); save(); } progress.textContent = state.solved.length + ' of ' + exercises.length + ' completed'; });
    button(box, 'Show output', () => { result.textContent = 'Expected output:\n' + exercises[select.selectedIndex].answer; }, 'secondary'); select.onchange = update; update(); notesCard();
  }

  if (cfg.type === 'vrchat') {
    const box = checklist('Before an embodiment session', ['The original AI Astra desktop app launches successfully.', 'VRChat OSC is enabled for the intended session.', 'The existing embodiment settings have been reviewed.', 'A private test confirms the messages are going to the intended place.', 'A stop or disconnect action is within reach.']);
    h('code', 'Run_AIAstra.bat', '', box); h('p', 'Launch the existing Electron app from its checkout. Its backend rejects browser-origin requests, so this page makes no direct backend calls.', 'muted', box); notesCard();
  }

  if (cfg.type === 'files') {
    const box = card('Import plan.csv', 'Choose a plan produced by the existing scanner. Review source and destination paths before marking any row approved.');
    const input = h('input', undefined, '', box); input.type = 'file'; input.accept = '.csv,text/csv';
    const summary = h('p', 'No plan imported.', 'badge', box), tableWrap = h('div', undefined, 'table-wrap', box);
    let rows = [], headers = [];
    const parse = (text) => { const output = []; let row = [], cell = '', quoted = false; for (let i = 0; i < text.length; i++) { const c = text[i]; if (c === '"') { if (quoted && text[i + 1] === '"') { cell += '"'; i++; } else quoted = !quoted; } else if (c === ',' && !quoted) { row.push(cell); cell = ''; } else if (c === '\n' && !quoted) { row.push(cell.replace(/\r$/, '')); if (row.some(Boolean)) output.push(row); row = []; cell = ''; } else cell += c; } row.push(cell.replace(/\r$/, '')); if (row.some(Boolean)) output.push(row); if (quoted) throw new Error('The CSV has an unmatched quote.'); return output; };
    const render = () => { tableWrap.replaceChildren(); summary.textContent = rows.length + ' proposed actions · ' + rows.filter((r) => r.Approved === 'yes').length + ' approved'; const table = h('table', undefined, '', tableWrap), tr = h('tr', undefined, '', h('thead', undefined, '', table)); for (const label of ['Approve', 'Action', 'Source', 'Destination', 'Reason']) h('th', label, '', tr); const body = h('tbody', undefined, '', table); for (const row of rows) { const t = h('tr', undefined, '', body), td = h('td', undefined, '', t), cb = h('input', undefined, '', td); cb.type = 'checkbox'; cb.checked = row.Approved === 'yes'; cb.setAttribute('aria-label', 'Approve ' + row.Action + ' for ' + row.Source); cb.onchange = () => { row.Approved = cb.checked ? 'yes' : ''; summary.textContent = rows.length + ' proposed actions · ' + rows.filter((r) => r.Approved === 'yes').length + ' approved'; }; for (const name of ['Action', 'Source', 'Destination', 'Reason']) h('td', row[name] || '', '', t); } };
    input.onchange = async () => { try { const file = input.files[0]; if (!file) return; if (file.size > 5 * 1024 * 1024) throw new Error('Choose a CSV smaller than 5 MB.'); const data = parse((await file.text()).replace(/^\uFEFF/, '')); headers = data.shift() || []; if (!['Action', 'Source', 'Approved'].every((h) => headers.includes(h))) throw new Error('This is not a File Master plan: Action, Source and Approved columns are required.'); rows = data.map((r) => { const row = Object.fromEntries(headers.map((h, i) => [h, r[i] || ''])); row.Approved = /^\s*(y|yes|x|1|true)\s*$/i.test(row.Approved) ? 'yes' : ''; return row; }); render(); say('Plan loaded in this tab. No file actions have run.'); } catch (e) { rows = []; headers = []; render(); say(e.message); } };
    button(box, 'Export reviewed plan', () => { if (!rows.length) { say('Import a plan first.'); return; } const quote = (v) => '"' + String(v).replaceAll('"', '""') + '"'; download([headers.map(quote).join(','), ...rows.map((r) => headers.map((h) => quote(r[h] || '')).join(','))].join('\r\n'), 'csv', 'file-master-reviewed-plan'); });
    const run = card('Run the scanner separately', 'The original tools stay in control of filesystem changes.'); h('code', '.\\run-scan.cmd', '', run); h('p', 'After reviewing the exported plan, use File Master’s documented dry run before applying it. This page never runs a shell command.', 'muted', run);
  }

  if (cfg.type === 'discord') {
    const box = card('Existing local controllers', 'Start each installed companion first, then open its controls.');
    // The control panel addresses stay on this PC, in apps/<repo>-local-services-20261014.js (never committed or
    // published; docs/local-services-20261014.md). The public page only names the services.
    const row = h('div', undefined, '', box), note = h('p', '', 'muted', box);
    const show = () => { const known = window.LOCAL_SERVICES || {}; let shown = 0;
      for (const [label, id] of [['Open OpenAI controls', 'openai-discord-presence'], ['Open Anthropic controls', 'anthropic-discord-presence']]) { const url = String(known[id] || ''); if (/^http:\/\/(127\.0\.0\.1|localhost):\d{2,5}\/$/.test(url)) { link(row, label, url, 'button'); shown++; } }
      note.textContent = shown ? 'Connection status has not been checked. If a page does not open, run its existing Start … Discord Presence.cmd launcher.' : 'These controls run on your own PC. Open this page from your installed farm, with its local services file set up (docs/local-services-20261014.md).'; };
    if (location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) { const s = document.createElement('script'); s.src = cfg.repo + '-local-services-20261014.js'; s.onload = s.onerror = show; document.head.append(s); } else show();
    checklist('Presence checklist', ['Discord desktop is running.', 'Activity sharing is enabled in Discord.', 'The intended companion is running.', 'The profile card was inspected in Discord.', 'If both apps are running, the visible result was checked rather than assumed.']); notesCard();
  }

  if (cfg.type === 'paper') {
    const box = card('Original Paper Girl', 'Use the original app directly if it cannot appear in the embedded view.'); link(box, 'Open original Paper Girl', cfg.live, 'button'); const frame = h('iframe', undefined, 'original-app', box); frame.src = cfg.live; frame.title = 'Paper Girl original application'; frame.referrerPolicy = 'no-referrer';
  }
}

const css = `.need{margin:6px 0}.need .inline{margin-left:6px;font-size:.85em}.key-pick{display:block;margin-top:4px;min-width:240px}.key-now{margin:12px 0}.key-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.key-cell{border:1px solid #3a3646;border-radius:12px;padding:10px;display:grid;gap:4px;justify-items:start;font-size:.9em}.key-cell img{image-rendering:pixelated}.key-cell.on{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent) inset}.key-noart{width:64px;height:64px;display:grid;place-items:center;color:#6f6880;border:1px dashed #3a3646;border-radius:8px}:root{color-scheme:dark;font:16px/1.6 system-ui,sans-serif;background:#17161d;color:#f3f0f7;--accent:#d8b4da;--panel:#23212c;--muted:#b6b0c3}*{box-sizing:border-box}body{margin:0}header,main,footer{max-width:1180px;margin:auto;padding:24px}header{padding-top:40px;display:grid;grid-template-columns:104px 1fr;column-gap:24px}header img{width:104px;height:104px;image-rendering:pixelated;grid-row:1/5;object-fit:contain}header .eyebrow{margin:0;color:var(--accent);text-transform:uppercase;letter-spacing:.13em;font-size:.75rem}h1{font-size:clamp(2rem,5vw,3rem);line-height:1.12;margin:7px 0 14px}h2{font-size:1.35rem;margin:0 0 6px}h3{font-size:1.05rem;margin:0 0 8px}p{margin:10px 0}a{color:var(--accent)}button,.button{font:inherit;border:1px solid var(--accent);color:#19161c;background:var(--accent);padding:9px 16px;border-radius:10px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:7px;line-height:1.35;margin:4px 6px 4px 0}.secondary{background:transparent;color:var(--accent)}.quiet{border-color:transparent;background:transparent;color:var(--muted)}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid white;outline-offset:3px}main{display:grid;gap:20px;padding-top:0}.card{background:var(--panel);border:1px solid #45404f;border-radius:18px;padding:24px}.muted,footer{color:var(--muted)}.toolbar{grid-column:1/-1;margin-top:18px}.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:18px}label{display:grid;gap:6px;font-size:.85rem;color:var(--muted);margin:12px 0}input,select,textarea{background:#17161e;border:1px solid #62586c;border-radius:9px;padding:11px;color:#f8f4fa;font:inherit;min-width:0;width:100%}textarea{min-height:120px;resize:vertical}input[type=checkbox]{width:19px;height:19px;flex:0 0 auto;accent-color:var(--accent)}.check{display:flex;align-items:center;gap:12px;font-size:1rem}.app-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(245px,1fr));gap:16px}.app-tile,.record{border:1px solid #494251;border-radius:12px;padding:18px;margin-top:12px}.badge{font-size:.78rem;color:var(--accent)}.empty{padding:24px;border:1px dashed #62586c;border-radius:10px;color:var(--muted)}pre,code{font-family:ui-monospace,monospace;background:#15131a;border:1px solid #433c4b;border-radius:9px;padding:14px;display:block;white-space:pre-wrap}table{width:100%;border-collapse:collapse;font-size:.85rem}th,td{text-align:left;padding:12px;border-bottom:1px solid #494251;vertical-align:top;overflow-wrap:anywhere}td{max-width:330px}.table-wrap{overflow-x:auto}#feedback{min-height:1.6em;color:var(--accent);grid-column:1/-1}.result{white-space:pre-wrap}.original-app{width:100%;height:75vh;border:1px solid #494251;border-radius:12px;margin-top:20px}footer{padding-top:0;font-size:.82rem}.limit{border-left:3px solid var(--accent);padding-left:12px;margin-top:22px}@media(max-width:620px){header{grid-template-columns:72px 1fr;gap:14px}header img{width:72px;height:72px}.form-grid{grid-template-columns:1fr}.card{padding:18px}header,main,footer{padding-left:16px;padding-right:16px}}`;
/** The pet whose picture heads a companion: the orchestrator (by role) for the Farmer's desk, otherwise the pet with that repo. */
export function petFor(registry, config) {
  const pet = config.host ? registry.pets.find((p) => p.role === 'orchestrator') : registry.pets.find((p) => p.repo === config.repo);
  if (!pet) throw new Error(`No registered pet for the ${config.repo} companion in pets.json.`);
  return pet;
}
const esc = (text) => text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Developer mode (card 060): the desk loads the installer's words, then the swap, in its <head>, and has the words switch
// in its footer, like every pet program page (test/developer-mode-test-20261019.mjs). The round rebuilds the desk every
// morning, so the generator writes them, never a hand edit. Claude Opus 5.5, 2026-10-20.
const WORDS = '<script src="words-mode-20261019.js"></script><script src="developer-words-20261019.js"></script>';
const WORDS_SWITCH = '<p class="words-switch" data-words-switch></p>';
if (process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href) {
const args = process.argv.slice(2);
const refreshExisting = args.includes('--refresh-existing');
const requested = new Set(args.filter((arg) => arg !== '--refresh-existing'));
for (const name of requested) if (!configs.some((config) => config.repo === name)) throw new Error('Unknown companion: ' + name);
if (refreshExisting && !requested.size) throw new Error('Name a companion explicitly: --refresh-existing <repo>. Re-publish changed source with a new tag.');
mkdirSync('apps', { recursive: true });
let built = 0, preserved = 0;
for (const config of configs) {
  if (requested.size && !requested.has(config.repo)) continue;
  const output = `apps/${config.file || config.repo}-20261008.html`;
  // Published companions retain their exact source bytes and version footer.
  // The Farmer's manager is generated from the current hub registry.
  if (config.type !== 'manager' && existsSync(output) && !refreshExisting) { preserved++; continue; }
  const pet = petFor(registry, config);
  const image = 'data:image/png;base64,' + readFileSync(art.pets[pet.art].frames.idle).toString('base64');
  const statusFile = registry.rounds && registry.rounds.status_file;
  const status = statusFile && existsSync(statusFile) ? JSON.parse(readFileSync(statusFile, 'utf8')) : null;
  const everyone = allPets(registry).map((p) => ({ repo: p.repo, pet: p.pet, stage: p.stage, audit: p.audit, key: moodKey(registry, p),
    frames: art.pets[p.art] ? Object.fromEntries(Object.entries(art.pets[p.art].frames).map(([m, f]) => [m, '../' + f])) : null }));
  // Every repo link names the pet's own GitHub account (card 058, Part 3): an example pet stays Astra's on another farm.
  const owners = Object.fromEntries(allPets(registry).map((p) => [p.repo, ownerOf(registry, p.repo)]));
  const data = { ...config, owner: ownerOf(registry, pet.repo), ...(config.type === 'manager' ? { pets: registry.pets, everyone, status, order: ORDER, owners } : {}) };
  const serialized = JSON.stringify(data).replaceAll('<', '\\u003c');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="author" content="Astra; OpenAI Codex GPT-6"><title>${esc(config.title)} · Astra's PetOS</title>${config.type === 'manager' ? WORDS : ''}<style>${css}</style></head><body style="--accent:${config.accent}"><header><img src="${image}" alt="${esc(pet.pet)}"><p class="eyebrow">${esc(config.subtitle)}</p><h1>${esc(config.title)}</h1><p>${esc(config.lead)}</p><p id="feedback" role="status" aria-live="polite"></p></header><main></main><footer><p class="limit">${esc(config.limit)}</p><p>Made by Astra · Local companion interface · 2026-10-08 · Built with OpenAI Codex (GPT-6)</p>${config.type === 'manager' ? WORDS_SWITCH : ''}</footer><script>window.APP_CONFIG=${serialized};(${clientMain.toString()})();</script></body></html>`;
  writeFileSync(output, html);
  built++;
}
console.log(`Built ${built} dated browser companion interfaces; preserved ${preserved} existing copies.`);
}
