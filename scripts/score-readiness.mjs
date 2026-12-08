import fs from 'node:fs';
import { p, writeJSON } from './lib/paths.mjs';
import { beadsList, beadsReady, scoutList } from './native-engines.mjs';

// Simple, explainable 0-100 "AI-Readiness" score: how well-formed is this
// repo's current state for an AI agent to pick up and keep working?
export function scoreReadiness() {
  const checks = [];

  const hasConstitution = fs.existsSync(p('THE_DEN.md')) || fs.existsSync(p('.specify/memory/constitution.md'));
  checks.push({ name: 'Constitution present', pass: hasConstitution, weight: 20 });

  const issues = beadsList();
  checks.push({ name: 'Task graph has entries', pass: issues.length > 0, weight: 15 });

  const ready = beadsReady();
  checks.push({ name: 'At least one unblocked task', pass: ready.length > 0, weight: 15 });

  const scouts = scoutList();
  const SCOUT_LIMIT = 3;
  checks.push({ name: `No more than ${SCOUT_LIMIT} open scouts`, pass: scouts.length <= SCOUT_LIMIT, weight: 10 });

  checks.push({ name: 'HANDOFF.md exists', pass: fs.existsSync(p('HANDOFF.md')), weight: 10 });
  checks.push({ name: 'REPO_MAP.md exists', pass: fs.existsSync(p('REPO_MAP.md')), weight: 10 });
  checks.push({ name: 'License present', pass: fs.existsSync(p('LICENSE')), weight: 10 });
  checks.push({ name: 'fox.config.yaml present', pass: fs.existsSync(p('fox.config.yaml')), weight: 10 });

  const testDir = fs.existsSync(p('test', 'fox')) ? p('test', 'fox') : p('test');
  const hasTests = fs.existsSync(testDir) && fs.readdirSync(testDir).some((f) => f.endsWith('.test.mjs'));
  checks.push({ name: 'Automated test suite present', pass: hasTests, weight: 10 });
  checks.push({ name: 'COMMANDS.md present', pass: fs.existsSync(p('COMMANDS.md')), weight: 5 });

  const total = checks.reduce((s, c) => s + c.weight, 0);
  const earned = checks.reduce((s, c) => s + (c.pass ? c.weight : 0), 0);
  const score = Math.round((earned / total) * 100);

  writeJSON(p('docs/badge.json'), {
    schemaVersion: 1,
    label: 'FOX readiness',
    message: `${score}/100`,
    color: score >= 80 ? 'brightgreen' : score >= 50 ? 'yellow' : 'red',
  });

  return { score, checks };
}
