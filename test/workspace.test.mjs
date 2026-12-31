// The FOX workspace page (docs/workspace/fox-workspace.html) is one self-contained
// file people open without a repo. These checks keep it that way: no network loads,
// valid embedded state, safe patch parsing, and a working sealed-copy round trip.
import nodeTest from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { FAKE_GITHUB } from './helpers/fake-secrets.mjs';

const FILE = fileURLToPath(new URL('../docs/workspace/fox-workspace.html', import.meta.url));
// They are about files of the FOX source repo, so a vendored copy of FOX skips them.
const vendored = fs.existsSync('.fox/bootstrap-manifest.json');
const test = vendored ? (name) => nodeTest(name, { skip: 'vendored FOX copy — checked in the FOX source repo' }, () => {}) : nodeTest;
const html = vendored ? '' : fs.readFileSync(FILE, 'utf8');
const script = html.slice(html.indexOf('<script id="fox-app">') + 21, html.lastIndexOf('</script>'));

// Pull named top-level functions/consts out of the page script so they can run in Node.
function extract(names) {
  const parts = [];
  for (const n of names) {
    const m = script.match(new RegExp(`^(?:async )?function ${n}\\(.*\\}$`, 'm')) || script.match(new RegExp(`^(?:async )?function ${n}\\([\\s\\S]*?^}`, 'm'))
      || script.match(new RegExp(`^const ${n} = [\\s\\S]*?;$`, 'm'));
    assert.ok(m, `found ${n} in the page script`);
    parts.push(m[0]);
  }
  return parts.join('\n');
}

test('page loads nothing from the network', () => {
  assert.doesNotMatch(html, /<(script|link|img|iframe)[^>]+(src|href)="https?:/i);
  assert.doesNotMatch(script, /\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon/);
});

test('embedded state is valid JSON with the expected sections', () => {
  const m = html.match(/<script id="fox-state" type="application\/json">([\s\S]*?)<\/script>/);
  const s = JSON.parse(m[1]);
  assert.equal(s.format, 'fox-workspace');
  for (const k of ['project', 'milestones', 'beads', 'lore', 'gaps', 'questions', 'personas', 'checkins']) assert.ok(k in s, k);
  assert.ok(s.beads.every((b) => s.beads.every((x) => x.id) && (b.deps || []).every((d) => s.beads.some((x) => x.id === d))), 'deps resolve');
});

test('page renders untrusted text with textContent, never innerHTML', () => {
  assert.doesNotMatch(script, /innerHTML|outerHTML\s*=|insertAdjacentHTML|document\.write\(/);
});

test('parsePatch accepts fenced JSON from a chat answer and rejects bad shapes', () => {
  const ctx = vm.createContext({});
  vm.runInContext(extract(['parsePatch']) + '\nthis.parsePatch = parsePatch;', ctx);
  const p = ctx.parsePatch('Here you go.\n```json\n{"beads_upsert":[{"id":"bd-1","title":"x"}],"questions_answer":[]}\n```\nAnything else?');
  assert.equal(p.beads_upsert[0].id, 'bd-1');
  assert.throws(() => ctx.parsePatch('{"beads_upsert": {"id": 1}}'), /must be a list/);
  assert.throws(() => ctx.parsePatch('{"hello": 1}'), /no FOX_PATCH keys/);
  assert.throws(() => ctx.parsePatch('no json here'), /no JSON/);
});

test('sealed copies round-trip with the right passphrase and fail with a wrong one', async () => {
  const ctx = vm.createContext({ crypto: globalThis.crypto, TextEncoder, btoa, atob, Uint8Array });
  vm.runInContext(extract(['b64', 'unb64', 'keyFrom']) + '\nthis.api = { b64, unb64, keyFrom };', ctx);
  const { b64, unb64, keyFrom } = ctx.api;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFrom('a long test passphrase', salt), new TextEncoder().encode('{"ok":true}')));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(b64(iv)) }, await keyFrom('a long test passphrase', unb64(b64(salt))), unb64(b64(ct)));
  assert.equal(new TextDecoder().decode(pt), '{"ok":true}');
  await assert.rejects(crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await keyFrom('the wrong passphrase', salt), ct));
});

test('page offers reports, skills and the chat modes people type', () => {
  for (const mode of ['start', 'checkin', 'report', 'skill', 'handoff']) assert.match(script, new RegExp(`\\b${mode}: \\[`));
  assert.match(script, /\["reports", \(\) => "Reports", reports\]/);
  assert.match(script, /\["skills", \(\) => "Skills", skills\]/);
  assert.match(script, /skills_upsert/);
  assert.doesNotMatch(html, /TS365|True Source/i, 'FOX is generic');
});

test('chat kit: start prompt and every chat skill have the fields assistants need', () => {
  const root = fileURLToPath(new URL('../chat/', import.meta.url));
  const start = fs.readFileSync(root + 'START.md', 'utf8');
  assert.match(start, /```text\n[\s\S]*FOX_PATCH[\s\S]*```/, 'start prompt is a copyable block with the patch format');
  const skills = fs.readdirSync(root + 'skills');
  assert.ok(skills.length >= 5);
  for (const name of skills) {
    const md = fs.readFileSync(`${root}skills/${name}/SKILL.md`, 'utf8');
    const fm = md.match(/^---\nname: ([a-z0-9-]+)\ndescription: (Use when .+)\n---\n/);
    assert.ok(fm, `${name} has name and a "Use when" description`);
    assert.equal(fm[1], name, `${name} folder matches its name`);
    assert.match(start + md, new RegExp(name.replace('fox-', '')), `${name} is reachable`);
  }
});

test('README carries the same start prompt as chat/START.md, and links that resolve', () => {
  const read = (f) => fs.readFileSync(fileURLToPath(new URL('../' + f, import.meta.url)), 'utf8');
  const prompt = (md) => md.split('```text\n')[1].split('```')[0];
  const readme = read('README.md');
  assert.equal(prompt(readme), prompt(read('chat/START.md')));
  for (const [, link] of readme.matchAll(/\]\(((?:chat\/|docs\/workspace\/)[^)#\s]+)/g)) {
    assert.ok(fs.existsSync(fileURLToPath(new URL('../' + link, import.meta.url))), `README link ${link} exists`);
  }
});

test('merging a teammate copy: theirs wins when newer, yours is kept when yours is newer', () => {
  const ctx = vm.createContext({});
  vm.runInContext(extract(['diffState']) + '\nthis.diffState = diffState;', ctx);
  ctx.S = { beads: [{ id: 'a', title: 'A', status: 'open', updated: '2027-01-02' }, { id: 'b', title: 'B', status: 'open', updated: '2027-03-01' }],
    lore: [{ title: 'Keep' }], reports: [], gaps: [], questions: [], milestones: [], schedules: [], skills: [] };
  const plan = ctx.diffState({ beads: [{ id: 'a', title: 'A', status: 'closed', updated: '2027-02-01' }, { id: 'b', title: 'B2', status: 'open', updated: '2027-02-01' },
    { id: 'c', title: 'C' }], lore: [{ title: 'Keep' }, { title: 'New' }] });
  assert.deepEqual([plan.adds.length, plan.changes.length, plan.kept], [2, 1, 1]);
});

test('team rhythm exports a valid recurring calendar event', () => {
  const ctx = vm.createContext({});
  vm.runInContext(extract(['DAYS', 'ics']) + '\nthis.ics = ics;', ctx);
  vm.runInContext('var MODES = {report: ["Write a report", ""]}; var REPO = "https://example.test"; var S = {project: {name: "P; x"}}; var fileName = () => "p.html";', ctx);
  const out = ctx.ics({ id: 'S-1', what: 'Friday, report', mode: 'report', cadence: 'biweekly', day: 'FR', time: '15:30' });
  assert.match(out, /^BEGIN:VCALENDAR\r\n[\s\S]*RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=FR\r\n[\s\S]*END:VCALENDAR$/);
  assert.match(out, /DTSTART:\d{8}T153000\r\n/);
  assert.match(out, /SUMMARY:FOX: Friday\\, report · P\\; x/);
});

test('page asks for a GitHub star and links the framework', () => {
  assert.match(html, /class="star" href="https:\/\/github\.com\/Sabiniano-Technology-Public\/FOX-Framework-Public"/);
  for (const mode of ['roundtable', 'idea', 'audit', 'schedule']) assert.match(script, new RegExp(`\\b${mode}: \\[`));
});

test('scheduled report workflow is opt-in and read-only', () => {
  const wf = fs.readFileSync(fileURLToPath(new URL('../.github/workflows/fox-scheduled-report.yml', import.meta.url)), 'utf8');
  assert.match(wf, /vars\.FOX_SCHEDULED_REPORT == 'on'/);
  assert.match(wf, /permissions:\n  contents: read/);
  assert.doesNotMatch(wf, /git push|contents: write/);
});

test('share scan flags contact details, money and keys, but not dates or ids', () => {
  const ctx = vm.createContext({});
  vm.runInContext(extract(['SECTIONS', 'SENSITIVE', 'TEXT_FIELDS', 'itemId', 'scanSensitive']) + '\nthis.scan = scanSensitive;', ctx);
  const clean = { current_state: 'Requests arrive by email.', beads: [{ id: 'bd-1', title: 'Pilot from 2027-01-02 to 2027-03-31', updated: '2027-01-02', check: 'customer-request-portal-for-the-support-team works' }] };
  assert.equal(ctx.scan(clean).length, 0, ctx.scan(clean).join("; "));
  const bad = { beads: [{ id: 'bd-2', title: 'Email ana@example.com, call (555) 123-4567, budget $5,000' }],
    lore: [{ id: '0001', decision: `Use key ${FAKE_GITHUB} with password: hunter2 on 10.0.0.12` }] };
  const hits = ctx.scan(bad).join('; ');
  for (const k of ['email address in tasks bd-2', 'phone number in tasks bd-2', 'money amount in tasks bd-2', 'key or token in decisions 0001', 'password in decisions 0001', 'IP address in decisions 0001'])
    assert.ok(hits.includes(k), k);
});

test('footer credits the FOX Framework with a link to the repo', () => {
  assert.match(html, /<footer id="powered"[^>]*>Built with the <a href="https:\/\/github\.com\/Sabiniano-Technology-Public\/FOX-Framework-Public"[^>]*>FOX Framework<\/a><\/footer>/);
  assert.doesNotMatch(html, /FOX framework ↗/);
});

test('How to use tab carries the current start prompt and every chat skill', () => {
  const page = html.match(/<script id="fox-start-prompt" type="text\/plain">\n([\s\S]*?)<\/script>/)[1];
  const start = fs.readFileSync(fileURLToPath(new URL('../chat/START.md', import.meta.url)), 'utf8').split('```text\n')[1].split('```')[0];
  assert.equal(page, start, 'page prompt matches chat/START.md');
  for (const name of fs.readdirSync(fileURLToPath(new URL('../chat/skills/', import.meta.url)))) assert.match(script, new RegExp(`\\["${name}", "`), `${name} listed in How to use`);
  assert.match(script, /\["help", \(\) => "How to use", help\]/);
  assert.match(html, /<button id="share"/);
});

test('themes: every preset is readable in light and dark, and controls are themed', () => {
  const ctx = vm.createContext({});
  vm.runInContext(extract(['BASE', 'PRESETS', 'lum', 'contrast']) + '\nthis.t = {BASE, PRESETS, contrast};', ctx);
  const { BASE, PRESETS, contrast } = ctx.t;
  for (const [name, p] of Object.entries(PRESETS)) for (const mode of ['light', 'dark']) {
    const c = { ...BASE[mode], ...p[mode] };
    assert.ok(contrast(c.ink, c.panel) >= 7, `${name} ${mode} text`);
    assert.ok(contrast(c.muted, c.panel) >= 4.5, `${name} ${mode} secondary text`);
    assert.ok(contrast(c.fox, c.panel) >= 3, `${name} ${mode} primary`);
  }
  assert.match(html, /option,optgroup\{background:var\(--panel\);color:var\(--ink\)\}/, 'dropdown options are themed');
  assert.match(html, /\[data-theme=light\]\{color-scheme:light/);
  assert.match(html, /<button id="mode"/);
  assert.match(html, /@media \(max-width:720px\)/);
});

test('theme_set from an AI is cleaned to hex colours only', () => {
  const ctx = vm.createContext({});
  vm.runInContext(extract(['TOKENS', 'BASE', 'isHex', 'cleanTheme']) + '\nvar TEXT = (v, n = 500) => typeof v === "string" ? v.slice(0, n) : "";\nthis.cleanTheme = cleanTheme;', ctx);
  const t = ctx.cleanTheme({ name: 'Brand', light: { fox: '#123ABC', bg: 'red;}</style><script>' }, dark: { ink: 'url(x)' } });
  assert.equal(t.light.fox, '#123abc');
  assert.equal(t.light.bg, '#f6f4f1');
  assert.equal(t.dark.ink, '#eef1f6');
});

test('artifact-ready: saves through the host when offered, never saves injected markup, chat links are real links', () => {
  assert.match(script, /host\.artifact\.publish\(serialize\(\)\)/);
  assert.match(script, /host\.downloads\.save\(\{filename: name, data: text\}\)/);
  assert.match(script, /function cleanTemplate\(\)/);
  assert.doesNotMatch(script, /window\.open\(/);
  assert.match(html, /<meta name="claude:search" content="[^"]{80,600}">/);
});

test('a canvas export (whole state) is accepted as a patch', () => {
  const ctx = vm.createContext({});
  vm.runInContext(extract(['parsePatch', 'stateToPatch']) + '\nthis.parsePatch = parsePatch;', ctx);
  vm.runInContext('var S = {lore: [{title: "Old"}], questions: [{id: "Q-1"}]};', ctx);
  const p = ctx.parsePatch(JSON.stringify({ beads: [{ id: 'bd-1', title: 'A' }], lore: [{ title: 'Old' }, { title: 'New' }], questions: [{ id: 'Q-1', a: 'yes' }, { id: 'Q-2', q: 'Why?' }] }));
  assert.equal(p.beads_upsert.length, 1);
  assert.equal(p.lore_append.map((d) => d.title).join(), 'New');
  assert.equal(p.questions_upsert.map((q) => q.id).join(), 'Q-2');
  assert.equal(p.questions_answer[0].a, 'yes');
});

test('README and chat/BUILD-APP.md carry the same live-app build prompt for each AI app', () => {
  const read = (f) => fs.readFileSync(fileURLToPath(new URL('../' + f, import.meta.url)), 'utf8');
  const blocks = (md) => [...md.matchAll(/```text\n(Build me a live FOX workspace app[\s\S]*?)```/g)].map((m) => m[1]);
  const readme = blocks(read('README.md')), file = blocks(read('chat/BUILD-APP.md'));
  assert.equal(readme.length, 4);
  assert.deepEqual(readme, file);
  for (const [b, app] of readme.map((b, i) => [b, ['Claude artifact', 'ChatGPT canvas', 'Gemini Canvas', 'Copilot Page'][i]])) {
    assert.ok(b.includes(app), app);
    for (const must of ['no external scripts', 'never as HTML', 'Export', 'Built with the FOX Framework', 'light and dark']) assert.ok(b.includes(must), `${app}: ${must}`);
  }
  assert.match(read('README.md'), /<details>\n<summary><b>Install: new or existing repository<\/b><\/summary>/);
});
