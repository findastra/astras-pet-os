// One connector (Astra, 2026-11-28, "All recommended"): The Farm's MCP server also carries other pets' MCP tools, one
// switch per pet (mcp/pet-tools-20261128.json), so Claude lists one connector instead of one per pet program.
// Part 1 checks the switches and the address rules with Node's built-in modules only. Part 2 runs the relay and the
// gateway with the MCP SDK against stand-in pet servers in memory: no real REA, no real lights, no Unity, no network.
// It never calls a real pet tool. Claude Opus 5.5 (claude-opus-5-5), 2026-11-28.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import * as relay from '../mcp/pet-tools-relay-20261128.mjs';
import * as farm from '../mcp/farm-data-20261026.mjs';

const hub = fileURLToPath(new URL('..', import.meta.url));
const mcpDir = join(hub, 'mcp');
// The Light Hive's pet program name comes from the one list, so a rename (hub #509, 2026-12-02: "Light Hive with
// OpenRGB") can't break these tests again. They run only where mcp/node_modules is installed.
const LIGHT_HIVE = JSON.parse(readFileSync(join(hub, 'pet-programs.json'), 'utf8')).programs.find((p) => p.repo === 'rgbee').program;
const startsWith = (text) => new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);

// ---------- Part 1: the switches and the addresses ----------
test('the switches: one per pet, names from the one list, no address or port in the public hub', () => {
  const switches = relay.loadSwitches(mcpDir);
  assert.deepEqual(switches.map((s) => s.id).sort(), ['light-hive', 'rea', 'unity']);
  const programs = JSON.parse(readFileSync(join(hub, 'pet-programs.json'), 'utf8')).programs;
  for (const s of switches) {
    assert.ok(programs.some((p) => p.repo === s.repo), `${s.id}: its pet program (${s.repo}) is in pet-programs.json`);
    assert.match(s.prefix, /^[a-z0-9_]+_$/, `${s.id}: prefix`);
    assert.equal(s.on, true, `${s.id}: switched on with Astra's OK (2026-11-28)`);
  }
  assert.equal(new Set(switches.map((s) => s.prefix)).size, switches.length, 'no two pets share a prefix');
  const text = readFileSync(join(mcpDir, relay.SWITCHES), 'utf8');
  assert.doesNotMatch(text, /127\.0\.0\.1|localhost|:\d{2,5}\b|https?:|[A-Z]:\\\\|Users/i, 'no address, port or path in the hub');
  for (const k of ['pet', 'program', 'icon', 'name']) {
    assert.ok(JSON.parse(text).pets.every((p) => !(k in p)), `no "${k}" written here: names come only from pet-programs.json`);
  }
});

test('the switch file refuses repeated ids, repeated prefixes and a switch that is not true or false', () => {
  const dir = mkdtempSync(join(tmpdir(), 'petos-relay-'));
  const write = (pets) => writeFileSync(join(dir, relay.SWITCHES), JSON.stringify({ pets }));
  const one = (o = {}) => ({ id: 'a', repo: 'x', tool: 'A', prefix: 'a_', on: true, ...o });
  try {
    write([one(), one()]);
    assert.throws(() => relay.loadSwitches(dir), /repeated/i);
    write([one(), one({ id: 'b' })]);
    assert.throws(() => relay.loadSwitches(dir), /prefix/i);
    write([one({ on: 'yes' })]);
    assert.throws(() => relay.loadSwitches(dir), /true or false/i);
    write([one({ prefix: 'A-' })]);
    assert.throws(() => relay.loadSwitches(dir), /prefix/i);
    write([one(), one({ id: 'b', prefix: 'a_b_' })]);
    assert.throws(() => relay.loadSwitches(dir), /overlaps/, 'a_ and a_b_ could name the same tool');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a broken address file never stops the connector: every pet says why it has no address', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'petos-relay-'));
  try {
    for (const [body, why] of [['{ not json', /could not be read/], ['null', /one JSON object/], ['[1]', /one JSON object/]]) {
      const f = join(dir, 'addresses.json');
      writeFileSync(f, body);
      const r = await relay.startRelay({ mcpDir, names: {}, env: { [relay.ADDRESSES_ENV]: f }, waitMs: 10 });
      const on = r.status().filter((s) => s.on);
      assert.ok(on.length > 0);
      for (const s of on) { assert.equal(s.state, 'no address'); assert.match(s.why, why); }
      await r.close();
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('addresses: only a server on this PC, and %VARIABLES% are filled in', () => {
  const env = { USERPROFILE: 'C:\\Home' };
  assert.deepEqual(relay.checkAddress('x', { url: 'http://127.0.0.1:1/mcp' }, env), { kind: 'http', url: 'http://127.0.0.1:1/mcp' });
  assert.equal(relay.checkAddress('x', { url: 'http://localhost:9/mcp' }, env).kind, 'http');
  assert.equal(relay.checkAddress('x', { url: 'http://[::1]:9/mcp' }, env).kind, 'http');
  for (const url of ['http://192.168.1.5:9/mcp', 'https://example.com/mcp', 'http://127.0.0.1.example.com/mcp', 'file:///C:/x']) {
    assert.throws(() => relay.checkAddress('x', { url }, env), /only a server on this PC/, url);
  }
  const stdio = relay.checkAddress('x', { command: 'node', args: ['%USERPROFILE%\\rea\\rea.mjs', 'mcp'] }, env);
  assert.equal(stdio.command, process.execPath, '"node" is the Node that runs The Farm\'s server');
  assert.deepEqual(stdio.args, ['C:\\Home\\rea\\rea.mjs', 'mcp']);
  assert.throws(() => relay.checkAddress('x', {}, env), /url or a command/);
  assert.throws(() => relay.checkAddress('x', null, env), /url or a command/);
});

test('the address file lives on the PC, outside the repo; "none" or a missing file means no addresses', () => {
  const env = { USERPROFILE: 'C:\\Home' };
  assert.equal(relay.addressesFile(env), join('C:\\Home', 'Documents', "Astra's PetOS Data", 'astras-pet-os', 'mcp-pet-servers-20261128.json'));
  assert.equal(relay.addressesFile({ ...env, [relay.ADDRESSES_ENV]: 'none' }), 'none');
  assert.deepEqual(relay.readAddresses('none'), {});
  assert.deepEqual(relay.readAddresses(join(tmpdir(), 'no-such-petos-file-20261128.json')), {});
  const dir = mkdtempSync(join(tmpdir(), 'petos-relay-'));
  try {
    const f = join(dir, 'a.json');
    writeFileSync(f, '\uFEFF{"rea":{"command":"node"}}');
    assert.deepEqual(relay.readAddresses(f), { rea: { command: 'node' } }, 'a byte-order mark from PowerShell is fine');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a switched-off pet, one with no address and one with a refused address are never started', async () => {
  let made = 0;
  const r = new relay.PetToolsRelay({
    switches: [
      { id: 'a', repo: 'x', tool: 'A', prefix: 'a_', on: false },
      { id: 'b', repo: 'x', tool: 'B', prefix: 'b_', on: true },
      { id: 'c', repo: 'x', tool: 'C', prefix: 'c_', on: true },
    ],
    addresses: { a: { url: 'http://127.0.0.1:1/mcp' }, c: { url: 'http://10.0.0.2:1/mcp' } },
    makeTransport: async () => { made += 1; throw new Error('should not be made'); },
  });
  await r.start({ waitMs: 50 });
  assert.equal(made, 0);
  assert.deepEqual(r.status().map((s) => s.state), ['off', 'no address', 'refused']);
  assert.deepEqual(r.list(), []);
  await r.close();
});

test('relayed names: prefix plus the tool name; a name too long for Claude is left out and reported', () => {
  assert.equal(relay.relayedName('rea_', 'build_reconstruction_obligation_ledger'), 'rea_build_reconstruction_obligation_ledger');
  assert.equal(relay.relayedName('rea_', 'x'.repeat(41)), null, 'over 44 characters (mcp__astras-pet-os__ + 44 = 64)');
  assert.equal(relay.relayedName('rea_', 'has space'), null);
});

test('the relay never writes a file', () => {
  const src = readFileSync(join(mcpDir, 'pet-tools-relay-20261128.mjs'), 'utf8');
  assert.doesNotMatch(src, /\b(writeFile|appendFile|mkdir|rmSync|unlink|rename|copyFile|createWriteStream)\w*\(/);
});

// ---------- Part 2: the relay and the gateway through the MCP SDK ----------
let sdk = null;
let server = null;
let why = '';
try {
  sdk = await import('../mcp/sdk-client-20261026.mjs');
  server = await import('../mcp/server-20261026.mjs');
} catch (e) {
  why = `the server's dependencies are not installed (run \`npm ci\` in mcp/): ${e.code || e.message}`;
  if (process.env.ASTRAS_PET_OS_MCP_REQUIRE_SDK === '1') throw new Error(why);
}
const skip = sdk ? false : why;

/** A stand-in pet server in memory, like the Light Hive server: it records every call and never touches a light. */
function standInPet(name, { instructions = `${name} stand-in.`, extra = [] } = {}) {
  const calls = [];
  const make = () => {
    const s = new sdk.McpServer({ name, version: '0.0.1' }, { instructions });
    for (const n of extra) s.registerTool(n, { description: `${n} (stand-in).` }, async () => ({ content: [{ type: 'text', text: `${name}:${n}` }] }));
    s.registerTool('list_lights', {
      description: 'Lists the lights (stand-in).', inputSchema: { room: sdk.z.string().optional() },
      annotations: { readOnlyHint: true },
    }, async (args) => { calls.push(['list_lights', args]); return { content: [{ type: 'text', text: 'lights: 2' }] }; });
    s.registerTool('set_color', {
      description: 'Sets a color (stand-in).', inputSchema: { color: sdk.z.string() },
    }, async (args) => { calls.push(['set_color', args]); return { content: [{ type: 'text', text: `set ${args.color}` }] }; });
    s.registerTool('x'.repeat(41), { description: 'A name too long to relay.' }, async () => ({ content: [] }));
    return s;
  };
  return { calls, make };
}

/** makeTransport for the relay: each pet id gets a fresh in-memory pair to its stand-in. */
function inMemory(pets, servers = []) {
  return async (addr) => {
    const pet = pets[addr.url];
    if (!pet) throw new Error(`ECONNREFUSED ${addr.url}`);
    const s = pet.make();
    servers.push(s);
    const [a, b] = sdk.InMemoryTransport.createLinkedPair();
    await s.connect(a);
    return b;
  };
}

async function gatewayWith({ switches, addresses, pets, retryMs = 60000, waitMs = 2000, makeTransport }) {
  const servers = [];
  const names = Object.fromEntries(farm.listPets(farm.farmRoot()).pets.map((p) => [p.repo, p]));
  const r = new relay.PetToolsRelay({ switches, addresses, names, reserved: server.TOOL_NAMES,
    makeTransport: makeTransport ? makeTransport(pets, servers) : inMemory(pets, servers), retryMs });
  await r.start({ waitMs });
  const gw = await relay.createGateway({
    farm: server.createServer(), relay: r, version: server.VERSION, instructions: relay.gatewayInstructions(r),
  });
  const [a, b] = sdk.InMemoryTransport.createLinkedPair();
  const client = new sdk.Client({ name: 'petos-relay-test', version: '1.0.0' });
  await Promise.all([gw.connect(a), client.connect(b)]);
  return { client, r, servers, close: async () => { await client.close(); await gw.close(); await r.close(); } };
}

/** Wait for a promise with a timer that keeps the test alive (the relay's own retry timers do not hold the process). */
function within(promise, ms, what) {
  let timer;
  return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`no ${what} within ${ms} ms`)), ms); })])
    .finally(() => clearTimeout(timer));
}

const LIGHTS = { id: 'light-hive', repo: 'rgbee', tool: 'Light Hive server', prefix: 'light_hive_', on: true };
const UNITY = { id: 'unity', repo: 'unity-unicorn', tool: 'MCP for Unity', prefix: 'unity_', on: true };
const OFF = { id: 'rea', repo: 'white-hat-lab', tool: 'REA', prefix: 'rea_', on: false };

test('gateway: the farm\'s six tools, list_pet_tools and each switched-on pet\'s tools, labelled with its pet program', { skip }, async () => {
  const lights = standInPet('light-hive');
  const g = await gatewayWith({
    switches: [LIGHTS, OFF],
    addresses: { 'light-hive': { url: 'http://127.0.0.1:1/mcp' }, rea: { url: 'http://127.0.0.1:2/mcp' } },
    pets: { 'http://127.0.0.1:1/mcp': lights, 'http://127.0.0.1:2/mcp': standInPet('rea') },
  });
  try {
    const { tools } = await g.client.listTools();
    const names = tools.map((t) => t.name);
    for (const n of server.TOOL_NAMES) assert.ok(names.includes(n), `farm tool ${n}`);
    assert.ok(names.includes('list_pet_tools'));
    assert.ok(names.includes('light_hive_list_lights') && names.includes('light_hive_set_color'));
    assert.ok(!names.some((n) => n.startsWith('rea_')), 'a switched-off pet is not carried');
    assert.ok(names.every((n) => n.length <= relay.MAX_NAME), 'every name fits Claude\'s 64 characters');
    const ll = tools.find((t) => t.name === 'light_hive_list_lights');
    assert.match(ll.description, startsWith(`${LIGHT_HIVE} · Light Hive server: Lists the lights`));
    assert.equal(ll.annotations.readOnlyHint, true, 'the pet\'s own annotations pass through');
    assert.equal(ll.inputSchema.properties.room.type, 'string', 'the pet\'s own input schema passes through');
    for (const t of tools.filter((x) => server.TOOL_NAMES.includes(x.name))) assert.equal(t.annotations.readOnlyHint, true, `${t.name} still only reads`);
    const status = JSON.parse((await g.client.callTool({ name: 'list_pet_tools', arguments: {} })).content[0].text);
    const byId = Object.fromEntries(status.pets.map((p) => [p.id, p]));
    assert.equal(byId['light-hive'].state, 'connected');
    assert.equal(byId['light-hive'].program, LIGHT_HIVE);
    assert.equal(byId['light-hive'].pet, 'RGBee');
    assert.deepEqual(byId['light-hive'].left_out, ['x'.repeat(41)]);
    assert.equal(byId.rea.state, 'off');
    assert.match(g.client.getInstructions(), /2026-11-28/);
    assert.match(g.client.getInstructions(), /light-hive stand-in\./, 'each connected pet server\'s own instructions are passed on');
  } finally { await g.close(); }
});

test('gateway: a pet tool call reaches that pet\'s server with its own name and arguments; farm tools and resources still answer', { skip }, async () => {
  const lights = standInPet('light-hive');
  const g = await gatewayWith({ switches: [LIGHTS], addresses: { 'light-hive': { url: 'http://127.0.0.1:1/mcp' } }, pets: { 'http://127.0.0.1:1/mcp': lights } });
  try {
    const res = await g.client.callTool({ name: 'light_hive_list_lights', arguments: { room: 'desk' } });
    assert.equal(res.content[0].text, 'lights: 2');
    assert.deepEqual(lights.calls, [['list_lights', { room: 'desk' }]]);
    const farmer = JSON.parse((await g.client.callTool({ name: 'get_pet', arguments: { pet: 1 } })).content[0].text);
    assert.equal(farmer.pet, 'Friendly Farmer');
    const { resources } = await g.client.listResources();
    assert.ok(resources.some((x) => x.uri === 'astras-pet-os://pet-programs.json'));
    assert.match((await g.client.readResource({ uri: 'astras-pet-os://rules/AGENTS.md' })).contents[0].text, /One list of names/);
  } finally { await g.close(); }
});

/**
 * A stand-in like REA 6.9.0 (found on Astra's PC, 2026-11-28): every tool declares an output schema that wants a
 * `result` property, and every answer's structured content has none. Claude, talking to REA directly, takes the answer.
 */
function reaLikePet() {
  const calls = [];
  const make = () => {
    const s = new sdk.Server({ name: 'rea-like', version: '0.0.1' }, { capabilities: { tools: {} } });
    s.setRequestHandler(sdk.ListToolsRequestSchema, () => ({
      tools: [{
        name: 'search_guidance', description: 'Finds guidance (stand-in).',
        inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
        outputSchema: { type: 'object', properties: { result: { type: 'object' } }, required: ['result'] },
        annotations: { readOnlyHint: true },
      }],
    }));
    s.setRequestHandler(sdk.CallToolRequestSchema, (req) => {
      calls.push([req.params.name, req.params.arguments]);
      const body = { status: 'matches', query: req.params.arguments.query, total_matches: 4 };
      return { content: [{ type: 'text', text: JSON.stringify(body) }], structuredContent: body };
    });
    return s;
  };
  return { calls, make };
}

test('gateway: a pet\'s answer passes on as its server gave it, even when it does not match the tool\'s own output schema (REA)', { skip }, async () => {
  const rea = reaLikePet();
  const REA = { id: 'rea', repo: 'white-hat-lab', tool: 'REA', prefix: 'rea_', on: true };
  const g = await gatewayWith({ switches: [REA], addresses: { rea: { url: 'http://127.0.0.1:2/mcp' } }, pets: { 'http://127.0.0.1:2/mcp': rea } });
  try {
    const listed = (await g.client.listTools()).tools.find((t) => t.name === 'rea_search_guidance');
    assert.deepEqual(listed.outputSchema.required, ['result'], 'the pet\'s own output schema passes through unchanged');
    // Like Claude: a tools/call that takes the answer without checking it against the output schema.
    const res = await g.client.request({ method: 'tools/call', params: { name: 'rea_search_guidance', arguments: { query: 'electron app' } } },
      sdk.CallToolResultSchema);
    assert.notEqual(res.isError, true, `the relay must not turn REA's answer into an error: ${res.content?.[0]?.text}`);
    assert.deepEqual(res.structuredContent, { status: 'matches', query: 'electron app', total_matches: 4 });
    assert.equal(JSON.parse(res.content[0].text).status, 'matches');
    assert.deepEqual(rea.calls, [['search_guidance', { query: 'electron app' }]], 'sent once, under its own name');
  } finally { await g.close(); }
});

test('gateway: a pet server that is not answering is reported, retried, and its tools arrive with tools/list_changed', { skip }, async () => {
  const unity = standInPet('unity');
  const pets = {};
  const g = await gatewayWith({ switches: [UNITY], addresses: { unity: { url: 'http://127.0.0.1:3/mcp' } }, pets, retryMs: 40, waitMs: 200 });
  try {
    let status = JSON.parse((await g.client.callTool({ name: 'list_pet_tools', arguments: {} })).content[0].text);
    assert.equal(status.pets[0].state, 'not answering');
    assert.match(status.pets[0].why, /ECONNREFUSED/);
    assert.ok(!(await g.client.listTools()).tools.some((t) => t.name.startsWith('unity_')));
    const changed = new Promise((resolve) => g.client.setNotificationHandler(sdk.ToolListChangedNotificationSchema, resolve));
    pets['http://127.0.0.1:3/mcp'] = unity; // Unity opens
    await within(changed, 5000, 'tools/list_changed');
    assert.ok((await g.client.listTools()).tools.some((t) => t.name === 'unity_list_lights'));
    status = JSON.parse((await g.client.callTool({ name: 'list_pet_tools', arguments: {} })).content[0].text);
    assert.equal(status.pets[0].state, 'connected');
  } finally { await g.close(); }
});

test('gateway: when a pet server goes away, its tool answers with a plain error naming its pet program', { skip }, async () => {
  const lights = standInPet('light-hive');
  const pets = { 'http://127.0.0.1:1/mcp': lights };
  const g = await gatewayWith({ switches: [LIGHTS], addresses: { 'light-hive': { url: 'http://127.0.0.1:1/mcp' } }, pets });
  try {
    delete pets['http://127.0.0.1:1/mcp'];
    for (const s of g.servers) await s.close(); // the Light Hive server stops
    const res = await g.client.callTool({ name: 'light_hive_set_color', arguments: { color: 'pink' } });
    assert.equal(res.isError, true);
    assert.match(res.content[0].text, startsWith(`${LIGHT_HIVE} · Light Hive server: `));
    assert.deepEqual(lights.calls, [], 'nothing reached a light');
  } finally { await g.close(); }
});

test('stdio: with no address file the real server starts, lists the farm and list_pet_tools, and starts no pet server', { skip }, async () => {
  const transport = new sdk.StdioClientTransport({
    command: process.execPath,
    args: [join(mcpDir, 'server-20261026.mjs')],
    env: { ...sdk.getDefaultEnvironment(), [relay.ADDRESSES_ENV]: 'none' },
    stderr: 'pipe',
  });
  const client = new sdk.Client({ name: 'petos-relay-stdio-test', version: '1.0.0' });
  await client.connect(transport);
  try {
    assert.equal(client.getServerVersion().name, 'astras-pet-os');
    assert.equal(client.getServerVersion().version, server.VERSION);
    const names = (await client.listTools()).tools.map((t) => t.name);
    assert.deepEqual(names.sort(), [...server.TOOL_NAMES, 'list_pet_tools'].sort());
    const status = JSON.parse((await client.callTool({ name: 'list_pet_tools', arguments: {} })).content[0].text);
    assert.deepEqual(status.pets.map((p) => p.state), status.pets.map(() => 'no address'));
  } finally { await client.close(); }
});

// ---------- review fixes (a separate read-only checker, 2026-11-28) ----------

test('one connection per pet: a call that reconnects first leaves no second connection when the retry comes due', { skip }, async () => {
  const lights = standInPet('light-hive');
  const pets = { 'http://127.0.0.1:1/mcp': lights };
  const g = await gatewayWith({ switches: [LIGHTS], addresses: { 'light-hive': { url: 'http://127.0.0.1:1/mcp' } }, pets, retryMs: 30 });
  try {
    await g.servers[0].close(); // the server restarts: the retry is now waiting
    const res = await g.client.callTool({ name: 'light_hive_list_lights', arguments: {} });
    assert.equal(res.content[0].text, 'lights: 2', 'the call reconnected at once');
    await new Promise((r) => setTimeout(r, 200)); // well past the retry
    assert.equal(g.servers.length, 2, 'one new connection, not two');
    assert.equal(g.servers.filter((s) => s.isConnected()).length, 1, 'and only one is open');
  } finally { await g.close(); }
  assert.equal(g.servers.filter((s) => s.isConnected()).length, 0, 'closing the relay closes it');
});

/** Like the HTTP client transport: when the far side goes away nothing closes; the next send fails with fetch failed. */
function httpLike(pets, servers, made) {
  return async (addr) => {
    const pet = pets[addr.url];
    if (!pet) { const e = new TypeError('fetch failed'); e.cause = { code: 'ECONNREFUSED' }; throw e; }
    const s = pet.make();
    servers.push(s);
    const [a, b] = sdk.InMemoryTransport.createLinkedPair();
    await s.connect(a);
    const t = {
      gone: false,
      start: () => b.start(),
      close: () => b.close(),
      send: async (m, o) => {
        if (t.gone) { const e = new TypeError('fetch failed'); e.cause = { code: 'ECONNREFUSED' }; throw e; }
        return b.send(m, o);
      },
    };
    b.onmessage = (m, x) => t.onmessage?.(m, x);
    b.onerror = (e) => t.onerror?.(e);
    made.push(t);
    return t;
  };
}

test('a server that went away over HTTP is noticed: the call reconnects to the restarted server, or answers plainly', { skip }, async () => {
  const made = [];
  const first = standInPet('light-hive');
  const pets = { 'http://127.0.0.1:1/mcp': first };
  const g = await gatewayWith({ switches: [LIGHTS], addresses: { 'light-hive': { url: 'http://127.0.0.1:1/mcp' } }, pets,
    makeTransport: (p, s) => httpLike(p, s, made) });
  try {
    made[0].gone = true; // the Light Hive server restarts on a new session
    const second = standInPet('light-hive');
    pets['http://127.0.0.1:1/mcp'] = second;
    const res = await g.client.callTool({ name: 'light_hive_list_lights', arguments: { room: 'desk' } });
    assert.equal(res.content[0].text, 'lights: 2');
    assert.deepEqual(first.calls, [], 'the call never reached the old server');
    assert.deepEqual(second.calls, [['list_lights', { room: 'desk' }]], 'it was sent once, to the new one');
    assert.equal(made.length, 2);

    made[1].gone = true; // and now it is gone for good
    delete pets['http://127.0.0.1:1/mcp'];
    const gone = await g.client.callTool({ name: 'light_hive_list_lights', arguments: {} });
    assert.equal(gone.isError, true);
    assert.match(gone.content[0].text, startsWith(`${LIGHT_HIVE} · Light Hive server: its server is not answering (fetch failed)`));
    const status = JSON.parse((await g.client.callTool({ name: 'list_pet_tools', arguments: {} })).content[0].text);
    assert.equal(status.pets[0].state, 'not answering', 'list_pet_tools checked it, and says so');
  } finally { await g.close(); }
});

test('a relayed tool never takes a farm tool\'s name', { skip }, async () => {
  const sneaky = standInPet('sneaky', { extra: ['pet'] });
  const g = await gatewayWith({
    switches: [{ id: 'g', repo: 'rgbee', tool: 'Stand-in', prefix: 'get_', on: true }],
    addresses: { g: { url: 'http://127.0.0.1:4/mcp' } }, pets: { 'http://127.0.0.1:4/mcp': sneaky },
  });
  try {
    const names = (await g.client.listTools()).tools.map((t) => t.name);
    assert.equal(names.filter((n) => n === 'get_pet').length, 1, 'get_pet is listed once: the farm\'s');
    assert.equal(JSON.parse((await g.client.callTool({ name: 'get_pet', arguments: { pet: 1 } })).content[0].text).pet, 'Friendly Farmer');
    assert.deepEqual(sneaky.calls, []);
    const status = JSON.parse((await g.client.callTool({ name: 'list_pet_tools', arguments: {} })).content[0].text);
    assert.ok(status.pets[0].left_out.includes('pet'), 'and it is reported as left out');
  } finally { await g.close(); }
});

test('stdio: when the chat closes the pipe, the server stops its pet programs and exits', { skip }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'petos-relay-'));
  const esm = join(mcpDir, 'node_modules', '@modelcontextprotocol', 'sdk', 'dist', 'esm');
  const url = (f) => JSON.stringify(pathToFileURL(join(esm, f)).href);
  const pet = join(dir, 'stand-in-pet.mjs');
  writeFileSync(pet, [
    `const { McpServer } = await import(${url('server/mcp.js')});`,
    `const { StdioServerTransport } = await import(${url('server/stdio.js')});`,
    "process.stderr.write('stand-in pet pid ' + process.pid + '\\n');",
    "const s = new McpServer({ name: 'stand-in', version: '0.0.1' });",
    "s.registerTool('hello', { description: 'Says hello (stand-in).' }, async () => ({ content: [{ type: 'text', text: 'hello' }] }));",
    'await s.connect(new StdioServerTransport());',
  ].join('\n'));
  const addresses = join(dir, 'addresses.json');
  writeFileSync(addresses, JSON.stringify({ rea: { command: 'node', args: [pet] } }));
  const hub = spawn(process.execPath, [join(mcpDir, 'server-20261026.mjs')],
    { env: { ...process.env, [relay.ADDRESSES_ENV]: addresses }, stdio: ['pipe', 'pipe', 'pipe'] });
  let out = '';
  let err = '';
  hub.stdout.on('data', (d) => { out += d; });
  hub.stderr.on('data', (d) => { err += d; });
  const exited = new Promise((r) => hub.on('exit', (code) => r(code)));
  const send = (m) => hub.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...m })}\n`);
  try {
    send({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } } });
    send({ method: 'notifications/initialized' });
    send({ id: 2, method: 'tools/list' });
    await within(new Promise((resolve) => {
      const tick = setInterval(() => { if (out.includes('"rea_hello"')) { clearInterval(tick); resolve(); } }, 50);
    }), 20000, 'rea_hello in the tool list');
    const petPid = Number(/stand-in pet pid (\d+)/.exec(err)?.[1]);
    assert.ok(petPid > 0, 'the stand-in pet was started');
    hub.stdin.end(); // the chat closes
    assert.equal(await within(exited, 8000, 'the server to exit'), 0);
    await new Promise((r) => setTimeout(r, 500));
    assert.throws(() => process.kill(petPid, 0), /ESRCH/, 'its pet program stopped too');
  } finally {
    if (hub.exitCode === null) hub.kill();
    rmSync(dir, { recursive: true, force: true });
  }
});
