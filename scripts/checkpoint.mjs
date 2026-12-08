import { p, appendJSONL, readJSONL, nowISO } from './lib/paths.mjs';

const MAX_STRIKES = 3;

export function logStep(scoutId, { step_id, status, git_sha = null, test_status = null, model = null, tokens = 0 }) {
  appendJSONL(p('checkpoints', `${scoutId}.jsonl`), {
    ts: nowISO(),
    step_id,
    status, // 'ok' | 'failed'
    git_sha,
    test_status,
    model,
    tokens,
  });
  return circuitBreakerState(scoutId);
}

export function circuitBreakerState(scoutId) {
  const log = readJSONL(p('checkpoints', `${scoutId}.jsonl`));
  let strikes = 0;
  for (let i = log.length - 1; i >= 0; i--) {
    if (log[i].status === 'failed') strikes++;
    else break;
  }
  return { strikes, tripped: strikes >= MAX_STRIKES, total_steps: log.length };
}

export function resumeInfo(scoutId) {
  const log = readJSONL(p('checkpoints', `${scoutId}.jsonl`));
  const lastOk = [...log].reverse().find((e) => e.status === 'ok');
  return {
    scoutId,
    lastGoodStep: lastOk || null,
    breaker: circuitBreakerState(scoutId),
    history: log,
  };
}
