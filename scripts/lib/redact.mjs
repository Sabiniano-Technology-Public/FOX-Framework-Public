// Shared secret-redaction patterns, used by distill-capture and by
// per-agent session logs. Centralized so adding a pattern helps everywhere
// at once instead of drifting between copies.
export const SECRET_PATTERNS = [
  /sk-[a-zA-Z0-9]{20,}/g,
  /gh[pousr]_[a-zA-Z0-9]{20,}/g,
  /AKIA[0-9A-Z]{16}/g,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
  /(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*['"]?[^\s'",]{6,}/gi,
];

export function scrub(text) {
  let out = text;
  for (const re of SECRET_PATTERNS) out = out.replace(re, '[REDACTED]');
  return out;
}
