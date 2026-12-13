// Test-first gate, enforced outside one developer's machine. `close` already
// refuses a test-first bead without --test-evidence; this audit repeats the
// rule over the whole task list, so CI fails when the gate was skipped by hand
// (a task list edited directly, a merge that lost the evidence field, or a
// placeholder such as "ok" typed in where a result belongs).
import { beadsList } from './native-engines.mjs';
import { isTestEvidence } from './lib/test-evidence.mjs';

export function checkTdd({ beads = beadsList() } = {}) {
  const testFirst = beads.filter((b) => b.require_test_first === true);
  const violations = testFirst
    .filter((b) => b.status === 'closed' && !isTestEvidence(b.test_evidence))
    .map((b) => ({ id: b.id, title: b.title }));

  return {
    ok: violations.length === 0,
    test_first_beads: testFirst.length,
    awaiting_test_evidence: testFirst.filter((b) => b.status !== 'closed').length,
    violations,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = checkTdd();
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) {
    console.error(`[fox] Test-first tasks closed without a test result: ${result.violations.map((v) => v.id).join(', ')}`);
    process.exit(1);
  }
}
