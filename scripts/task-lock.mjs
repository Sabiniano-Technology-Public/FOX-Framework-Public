import fs from 'node:fs';
import { p, readJSON, writeJSON, nowISO, ensureDir } from './lib/paths.mjs';

const TTL_MS = 30 * 60 * 1000; // 30 minutes

function lockPath(taskId) {
  return p('.locks', `${taskId}.json`);
}

export function acquireLock(taskId, owner) {
  const file = lockPath(taskId);
  const existing = readJSON(file);
  if (existing && Date.now() - new Date(existing.leased_at).getTime() < TTL_MS) {
    if (existing.owner !== owner) {
      throw new Error(`Task ${taskId} is leased by ${existing.owner} until ${new Date(new Date(existing.leased_at).getTime() + TTL_MS).toISOString()}`);
    }
  }
  const lease = { task_id: taskId, owner, leased_at: nowISO(), ttl_minutes: 30 };
  ensureDir(file);
  writeJSON(file, lease);
  return lease;
}

export function releaseLock(taskId) {
  const file = lockPath(taskId);
  if (fs.existsSync(file)) fs.rmSync(file);
}

export function listLocks() {
  const dir = p('.locks');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => readJSON(p('.locks', f)))
    .filter(Boolean)
    .map((lease) => ({
      ...lease,
      expired: Date.now() - new Date(lease.leased_at).getTime() >= TTL_MS,
    }));
}
