import test from 'node:test';
import assert from 'node:assert/strict';
import { parseYAML, stringifyYAML } from '../scripts/lib/yaml.mjs';

test('parseYAML: nested maps and scalar values', () => {
  const doc = parseYAML(`
a: 1
b:
  c: hello
  d: true
`);
  assert.deepEqual(doc, { a: 1, b: { c: 'hello', d: true } });
});

test('parseYAML: inline and block lists', () => {
  const doc = parseYAML(`
inline: [a, b, c]
block:
  - x
  - y
`);
  assert.deepEqual(doc, { inline: ['a', 'b', 'c'], block: ['x', 'y'] });
});

test('parseYAML: regression — an intentionally empty scalar stays a string, not []', () => {
  // This is the exact bug fixed earlier in the session: a bare `key:` with
  // nothing after it must collapse back to '', never silently become [].
  const doc = parseYAML(`
custom_domain:
socials:
  x:
  linkedin: "set"
`);
  assert.equal(doc.custom_domain, '');
  assert.equal(doc.socials.x, '');
  assert.equal(doc.socials.linkedin, 'set');
});

test('parseYAML + stringifyYAML round-trips without turning empty strings into arrays', () => {
  const original = { a: '', b: { c: '', d: 'kept' } };
  const roundTripped = parseYAML(stringifyYAML(original));
  assert.deepEqual(roundTripped, original);
});

test('stringifyYAML: quotes strings containing : or #, leaves plain strings bare', () => {
  const text = stringifyYAML({ plain: 'hello', tricky: 'a: b # c' });
  assert.match(text, /plain: hello/);
  assert.match(text, /tricky: "a: b # c"/);
});
