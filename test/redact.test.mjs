import test from 'node:test';
import assert from 'node:assert/strict';
import { scrub } from '../scripts/lib/redact.mjs';
import { FAKE_OPENAI, FAKE_GITHUB, FAKE_AWS, FAKE_PEM, PEM_HEADER } from './helpers/fake-secrets.mjs';

test('scrub: redacts OpenAI-style keys', () => {
  const out = scrub(`key is ${FAKE_OPENAI}`);
  assert.ok(!out.includes(FAKE_OPENAI));
  assert.ok(out.includes('[REDACTED]'));
});

test('scrub: redacts GitHub tokens and AWS access key IDs', () => {
  assert.ok(scrub(`token ${FAKE_GITHUB}`).includes('[REDACTED]'));
  assert.ok(scrub(FAKE_AWS).includes('[REDACTED]'));
});

test('scrub: redacts password= / api_key= style assignments', () => {
  assert.ok(scrub('password=hunter22hunter').includes('[REDACTED]'));
  assert.ok(scrub('api_key: "sup3rsecretvalue"').includes('[REDACTED]'));
});

test('scrub: redacts PEM private key blocks', () => {
  const pem = FAKE_PEM;
  assert.ok(scrub(`here is my key:\n${pem}`).includes('[REDACTED]'));
  assert.ok(!scrub(`here is my key:\n${pem}`).includes(PEM_HEADER));
});

test('scrub: leaves ordinary text untouched', () => {
  const plain = 'Fixed the auth bug by checking the token expiry before refresh.';
  assert.equal(scrub(plain), plain);
});
