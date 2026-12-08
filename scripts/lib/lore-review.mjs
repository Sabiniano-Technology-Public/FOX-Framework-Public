// Decision-record staleness tracking — concept from haft (see
// ATTRIBUTION.md), reimplemented independently. MADR records in `lore/` are
// write-once by design; this adds an append-only review log alongside them
// (lore/reviews.jsonl) so a sweep can flag decisions nobody has confirmed
// are still accurate in a long time, without touching the MADR files
// themselves.
import fs from 'node:fs';
import { p, readJSONL, writeJSONL, nowISO } from './paths.mjs';

const REVIEWS_PATH = p('lore/reviews.jsonl');
const DAY_MS = 24 * 60 * 60 * 1000;

function loreFiles() {
  const base = p('lore');
  if (!fs.existsSync(base)) return [];
  return fs
    .readdirSync(base)
    .filter((f) => /^\d{4}-.*\.md$/.test(f))
    .map((f) => {
      const slug = f.replace(/\.md$/, '');
      const content = fs.readFileSync(p('lore', f), 'utf8');
      const dateMatch = /\*\*Date:\*\*\s*(\d{4}-\d{2}-\d{2})/.exec(content);
      const titleMatch = /^#\s*\d+\.\s*(.+)$/m.exec(content);
      return {
        id: slug,
        title: titleMatch ? titleMatch[1] : slug,
        created: dateMatch ? dateMatch[1] : null,
        path: p('lore', f),
      };
    });
}

export function reviewLore(id, note = '') {
  const files = loreFiles();
  const match = files.find((f) => f.id === id || f.id.startsWith(id));
  if (!match) throw new Error(`No such lore record: ${id}`);
  const reviews = readJSONL(REVIEWS_PATH);
  const record = { id: match.id, reviewed: nowISO(), note };
  reviews.push(record);
  writeJSONL(REVIEWS_PATH, reviews);
  return record;
}

export function listStaleLore({ maxDays = 90 } = {}) {
  const files = loreFiles();
  const reviews = readJSONL(REVIEWS_PATH);
  const latestReviewById = {};
  for (const r of reviews) {
    if (!latestReviewById[r.id] || r.reviewed > latestReviewById[r.id]) latestReviewById[r.id] = r.reviewed;
  }
  const now = Date.now();
  return files
    .map((f) => {
      const effectiveDate = latestReviewById[f.id] || (f.created ? `${f.created}T00:00:00.000Z` : null);
      const ageDays = effectiveDate ? Math.floor((now - new Date(effectiveDate).getTime()) / DAY_MS) : null;
      return { ...f, lastReviewed: latestReviewById[f.id] || null, ageDays };
    })
    .filter((f) => f.ageDays === null || f.ageDays >= maxDays);
}
