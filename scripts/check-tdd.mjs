// Test-first gate, enforced outside one developer's machine. `close` already
// refuses a test-first bead without --test-evidence; this audit repeats the
// rule over the whole task list, so CI fails when the gate was skipped by hand
// (a task list edited directly, a merge that lost the evidence field, or a
// placeholder such as "ok" typed in where a result belongs).
//
// A `--force` close is a recorded exception, not a skipped gate: it is reported
// as a warning so one forced bead cannot turn CI red until someone edits history.
import { beadsList, FORCED_TEST_EVIDENCE } from './native-engines.mjs';
import { isTestEvidence } from './lib/test-evidence.mjs';

function isForcedClose(evidence) {
  return typeof evidence === 'string' && evidence.startsWith('(closed with --force');
}

export function checkTdd({ beads = beadsList() } = {}) {
  const testFirst = beads.filter((b) => b.require_test_first === true);
  const closed = testFirst.filter((b) => b.status === 'closed');
  const missing = closed.filter((b) => !isTestEvidence(b.test_evidence));
  const warnings = missing
    .filter((b) => isForcedClose(b.test_evidence))
    .map((b) => ({ id: b.id, title: b.title, note: b.test_evidence || FORCED_TEST_EVIDENCE }));
  const violations = missing
    .filter((b) => !isForcedClose(b.test_evidence))
    .map((b) => ({ id: b.id, title: b.title }));

  return {
    ok: violations.length === 0,
    test_first_beads: testFirst.length,
    awaiting_test_evidence: testFirst.filter((b) => b.status !== 'closed').length,
    violations,
    warnings,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = checkTdd();
  console.log(JSON.stringify(result, null, 2));
  if (result.warnings.length > 0) {
    console.error(
      `[fox] Warning: test-first tasks closed with --force: ${result.warnings.map((w) => w.id).join(', ')}. ` +
        'Record the real result with: ./bin/fox close <id> --test-evidence "<command> -> <result>"'
    );
  }
  if (!result.ok) {
    console.error(`[fox] Test-first tasks closed without a test result: ${result.violations.map((v) => v.id).join(', ')}`);
    process.exit(1);
  }
}
