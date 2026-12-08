// System-1 task router: a fast, deterministic, offline heuristic by default.
// If FOX_ROUTER_URL is set, FOX will POST to it and use the response instead
// (for wiring in a hosted router like TypeSafe Jev or a self-hosted "Jeff").
import fs from 'node:fs';
import { p, appendJSONL, nowISO } from '../scripts/lib/paths.mjs';

const TIERS = ['frontier', 'balanced', 'local_free'];

function heuristicRoute(task = {}) {
  const text = `${task.title || ''} ${task.description || ''}`.toLowerCase();
  const big = /architecture|migration|security|design|refactor across/.test(text);
  const small = /typo|rename|doc|comment|lint/.test(text);
  let tier = 'balanced';
  if (big) tier = 'frontier';
  else if (small) tier = 'local_free';
  return { tier, reason: big ? 'high-complexity keywords matched' : small ? 'low-complexity keywords matched' : 'default balanced tier' };
}

export async function routeTask(task) {
  const url = process.env.FOX_ROUTER_URL;
  if (url) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: 'route', task }),
      });
      if (res.ok) return await res.json();
    } catch {
      // fall through to offline heuristic
    }
  }
  return heuristicRoute(task);
}

export function checkGuardrail(cfg, proposedDependency) {
  const { allowed, banned } = cfg.licensing || {};
  if (banned && banned.includes(proposedDependency.license)) {
    return { ok: false, reason: `License ${proposedDependency.license} is banned by fox.config.yaml` };
  }
  if (allowed && !allowed.includes(proposedDependency.license)) {
    return { ok: false, reason: `License ${proposedDependency.license} is not in the allowed list` };
  }
  return { ok: true };
}

export function recordUsage({ model, tokens, usd, scout = null }) {
  appendJSONL(p('ledger/usage.jsonl'), { ts: nowISO(), model, tokens, usd, scout });
}

export function currentTier(cfg) {
  const usage = (() => {
    const file = p('ledger/usage.jsonl');
    try {
      return fs.readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
    } catch {
      return [];
    }
  })();
  const budget = cfg.agile?.default_usd_budget ?? 25;
  const spent = usage.reduce((s, u) => s + (u.usd || 0), 0);
  const pct = budget > 0 ? (spent / budget) * 100 : 0;
  const threshold = cfg.agile?.degrade_threshold_pct ?? 80;
  if (pct >= threshold) return { tier: 'balanced_or_lower', spent, budget, pct };
  return { tier: 'frontier_allowed', spent, budget, pct };
}
