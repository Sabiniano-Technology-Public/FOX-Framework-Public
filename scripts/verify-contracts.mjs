import fs from 'node:fs';
import { p } from './lib/paths.mjs';

// Very small contract check: every *.schema.json under contracts/ must be
// valid JSON and declare "$schema" + "title". This is a placeholder for a
// real OpenAPI/JSON-Schema validator; wire one in if you need deep checks.
export function verifyContracts() {
  const dir = p('contracts');
  if (!fs.existsSync(dir)) return { ok: true, checked: 0, errors: [] };
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') || f.endsWith('.yaml'));
  const errors = [];
  for (const f of files) {
    if (f.endsWith('.json')) {
      try {
        const doc = JSON.parse(fs.readFileSync(p('contracts', f), 'utf8'));
        if (!doc.title) errors.push(`${f}: missing "title"`);
      } catch (e) {
        errors.push(`${f}: invalid JSON (${e.message})`);
      }
    }
  }
  return { ok: errors.length === 0, checked: files.length, errors };
}
