// The FOX workspace page (docs/workspace/fox-workspace.html) is one self-contained
// file people open without a repo. These checks keep it that way: no network loads,
// valid embedded state, safe patch parsing, and a working sealed-copy round trip.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const FILE = fileURLToPath(new URL('../docs/workspace/fox-workspace.html', import.meta.url));
const html = fs.readFileSync(FILE, 'utf8');
const script = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));

// Pull named top-level functions/consts out of the page script so they can run in Node.
function extract(names) {
  const parts = [];
  for (const n of names) {
    const m = script.match(new RegExp(`^(?:async )?function ${n}\\([\\s\\S]*?^}`, 'm')) || script.match(new RegExp(`^const ${n} = [\\s\\S]*?;$`, 'm'));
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
