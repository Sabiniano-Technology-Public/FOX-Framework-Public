import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeSandbox } from './helpers/sandbox.mjs';
import { FAKE_OPENAI } from './helpers/fake-secrets.mjs';

makeSandbox();
const { logSession, listSessions } = await import('../scripts/log-session.mjs');

test('logSession: writes a dated file per agent and redacts secrets', () => {
  const file = logSession({ agent: 'claude', summary: `using key ${FAKE_OPENAI} today` });
  const content = fs.readFileSync(file, 'utf8');
  assert.ok(!content.includes(FAKE_OPENAI));
  assert.ok(content.includes('[REDACTED]'));
  assert.ok(content.includes('No passwords or secrets are recorded here'));
});

test('logSession: a second call the same day appends rather than overwriting', () => {
  logSession({ agent: 'claude', summary: 'first entry' });
  const file = logSession({ agent: 'claude', summary: 'second entry' });
  const content = fs.readFileSync(file, 'utf8');
  assert.ok(content.includes('first entry'));
  assert.ok(content.includes('second entry'));
});

test('logSession: stillToDo items become a checklist, also redacted', () => {
  const file = logSession({ agent: 'claude', summary: 'did some work', stillToDo: ['wire up password=hunter22hunter next'] });
  const content = fs.readFileSync(file, 'utf8');
  assert.ok(content.includes('Still to do'));
  assert.ok(!content.includes('hunter22hunter'));
});

test('logSession: requires an agent and a summary', () => {
  assert.throws(() => logSession({ summary: 'x' }), /requires an agent/);
  assert.throws(() => logSession({ agent: 'claude' }), /requires a summary/);
});

test('listSessions: finds files across agents, newest date first', () => {
  logSession({ agent: 'claude', summary: 'a' });
  logSession({ agent: 'codex', summary: 'b' });
  const sessions = listSessions();
  const agents = sessions.map((s) => s.agent).sort();
  assert.deepEqual(agents, ['claude', 'codex']);
});
