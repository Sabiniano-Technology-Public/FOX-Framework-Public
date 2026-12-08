// Evidence engine — a source-provenance register and a discrepancy register,
// modeled directly on ts365-one-pilot's shared/SOURCES.md. Additive to FOX:
// nothing here replaces beads/scouts/lore, it sits alongside them.
//
// Why this exists: FOX's task graph answers "what's the work and is it
// done." It has no place to record *why a claim is trustworthy* (which
// source it came from, and which source wins when two disagree) or to track
// *known conflicts between sources* until they're reconciled. Real
// governance/ops work needs both.
import crypto from 'node:crypto';
import { p, readJSONL, writeJSONL, nowISO } from './paths.mjs';

const SOURCES_PATH = p('evidence/sources.jsonl');
const DISCREPANCIES_PATH = p('evidence/discrepancies.jsonl');

// Precedence order, highest-trust first. Mirrors the rule ts365-one-pilot
// states explicitly: a live read beats a dated implementation result, which
// beats an audit/runbook, which beats a design/conversation record, which
// beats a generated illustration.
export const SOURCE_PRECEDENCE = [
  'live_read', // direct read of the running system right now
  'dated_result', // a timestamped implementation/test result
  'audit_runbook', // an audit, runbook, or recorded procedure
  'design_conversation', // a design doc, spec, or recorded conversation
  'generated_illustration', // an AI-generated example/mockup, lowest trust
];

export function sourceAdd({ label, kind = 'design_conversation', location = '', notes = '', excluded = false, exclusion_reason = '' }) {
  if (!SOURCE_PRECEDENCE.includes(kind)) {
    throw new Error(`Unknown source kind "${kind}". Valid: ${SOURCE_PRECEDENCE.join(', ')}`);
  }
  const sources = readJSONL(SOURCES_PATH);
  const id = `S-${String(sources.length + 1).padStart(3, '0')}`;
  const record = { id, label, kind, location, notes, excluded, exclusion_reason, created: nowISO() };
  sources.push(record);
  writeJSONL(SOURCES_PATH, sources);
  return record;
}

export function sourceList() {
  return readJSONL(SOURCES_PATH);
}

// Given two source ids, say which one wins by precedence (or null if tied).
export function sourcePrecedence(idA, idB) {
  const sources = readJSONL(SOURCES_PATH);
  const a = sources.find((s) => s.id === idA);
  const b = sources.find((s) => s.id === idB);
  if (!a || !b) throw new Error('Unknown source id(s)');
  const ra = SOURCE_PRECEDENCE.indexOf(a.kind);
  const rb = SOURCE_PRECEDENCE.indexOf(b.kind);
  if (ra === rb) return null;
  return ra < rb ? a.id : b.id;
}

export function discrepancyAdd({ claim_a, claim_b, sources = [], resolution = '', status = 'open' }) {
  const discrepancies = readJSONL(DISCREPANCIES_PATH);
  const id = `D-${String(discrepancies.length + 1).padStart(2, '0')}`;
  const record = {
    id,
    claim_a,
    claim_b,
    sources,
    status, // 'open' | 'resolved'
    resolution,
    created: nowISO(),
    updated: nowISO(),
  };
  discrepancies.push(record);
  writeJSONL(DISCREPANCIES_PATH, discrepancies);
  return record;
}

export function discrepancyResolve(id, resolution) {
  const discrepancies = readJSONL(DISCREPANCIES_PATH);
  const d = discrepancies.find((x) => x.id === id);
  if (!d) throw new Error(`No such discrepancy: ${id}`);
  d.status = 'resolved';
  d.resolution = resolution;
  d.updated = nowISO();
  writeJSONL(DISCREPANCIES_PATH, discrepancies);
  return d;
}

export function discrepancyList({ status = null } = {}) {
  const discrepancies = readJSONL(DISCREPANCIES_PATH);
  return status ? discrepancies.filter((d) => d.status === status) : discrepancies;
}
