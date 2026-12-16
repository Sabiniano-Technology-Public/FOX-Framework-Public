// List which repository owns each subject. Related repositories can
// cover similar topics, so keep those decisions explicit and
// machine-readable. Kept as its own JSONL file (not inside fox.config.yaml)
// since FOX's zero-dependency YAML writer only supports scalar lists, not
// lists of objects.
import { p, readJSONL, writeJSONL, nowISO } from './paths.mjs';

const AUTHORITY_PATH = p('authority/register.jsonl');

export function authorityAdd({ subject, canonical_repo, note = '' }) {
  const entries = readJSONL(AUTHORITY_PATH);
  const record = { subject, canonical_repo, note, created: nowISO() };
  entries.push(record);
  writeJSONL(AUTHORITY_PATH, entries);
  return entries;
}

export function authorityList() {
  return readJSONL(AUTHORITY_PATH);
}

// Given a subject string, say whether some OTHER repo is already declared
// authoritative for it. Returns the matching entry, or null.
export function authorityCheck(subject) {
  const entries = authorityList();
  const needle = subject.toLowerCase();
  return (
    entries.find(
      (e) => e.subject.toLowerCase().includes(needle) || needle.includes(e.subject.toLowerCase())
    ) || null
  );
}
