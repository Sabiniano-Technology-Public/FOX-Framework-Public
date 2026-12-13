// What counts as a recorded test result: the command that ran and the result
// it gave, in the shape the docs already show ("node --test -> 14 passed").
// A bare "ok" or "done" does not tell the next session what was run, so
// `close` and `fox tdd` both reject it.
const SEPARATOR = /\s*(?:->|→)\s*/;

export function isTestEvidence(value) {
  if (typeof value !== 'string') return false;
  const parts = value.split(SEPARATOR);
  if (parts.length !== 2) return false;
  const [command, result] = parts.map((part) => part.trim());
  return command.length > 0 && result.length > 0;
}

export const TEST_EVIDENCE_SHAPE = '"<command> -> <result>", e.g. "node --test -> 14 passed"';
