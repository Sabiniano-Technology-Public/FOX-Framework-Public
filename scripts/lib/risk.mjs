// Risk/Gap register — modeled on ts365-one-pilot's platform/GAPS.md
// (Gap / Consequence / Closure-and-owner). Separate from the beads task
// graph on purpose: a gap is a *known unresolved exposure*, not a unit of
// work someone has committed to doing next. Closing a gap should point at
// the bead(s) that actually closed it, but the gap record survives as a
// dated history of what was known and when.
import { p, readJSONL, writeJSONL, nowISO } from './paths.mjs';

const GAPS_PATH = p('risk/gaps.jsonl');

export function gapAdd({ gap, consequence = '', owner = null, closure_plan = '', severity = 'medium', related_beads = [] }) {
  const gaps = readJSONL(GAPS_PATH);
  const id = `G-${String(gaps.length + 1).padStart(3, '0')}`;
  const record = {
    id,
    gap,
    consequence,
    severity, // 'low' | 'medium' | 'high' | 'critical'
    owner,
    closure_plan,
    related_beads,
    status: 'open', // 'open' | 'resolved'
    resolved_note: null,
    created: nowISO(),
    updated: nowISO(),
  };
  gaps.push(record);
  writeJSONL(GAPS_PATH, gaps);
  return record;
}

export function gapResolve(id, note) {
  const gaps = readJSONL(GAPS_PATH);
  const g = gaps.find((x) => x.id === id);
  if (!g) throw new Error(`No such gap: ${id}`);
  g.status = 'resolved';
  g.resolved_note = note;
  g.updated = nowISO();
  writeJSONL(GAPS_PATH, gaps);
  return g;
}

export function gapList({ status = null } = {}) {
  const gaps = readJSONL(GAPS_PATH);
  return status ? gaps.filter((g) => g.status === status) : gaps;
}
