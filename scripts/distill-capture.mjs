import { p, appendJSONL, nowISO } from './lib/paths.mjs';
import { scrub } from './lib/redact.mjs';

export function captureDistillExample({ prompt, response, scout = null }) {
  appendJSONL(p('ledger/distill-dataset.jsonl'), {
    ts: nowISO(),
    scout,
    prompt: scrub(prompt || ''),
    response: scrub(response || ''),
  });
}
