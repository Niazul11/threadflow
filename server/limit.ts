// Slows down password guessing: after 10 wrong passwords, sign-in to that account from that address waits 15 minutes.
// The counts are kept in memory, so each server instance counts on its own and a restart clears them.
const MAX_FAILURES = 10;
const WAIT_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; until: number }>();

export function tooManyFailures(key: string, now = Date.now()): boolean {
  const entry = failures.get(key);
  if (entry && entry.until <= now) failures.delete(key);
  return (failures.get(key)?.count ?? 0) >= MAX_FAILURES;
}

export function addFailure(key: string, now = Date.now()) {
  // Forget old entries now and then, so the list cannot grow without end.
  if (failures.size > 5000) for (const [k, entry] of failures) if (entry.until <= now) failures.delete(k);
  failures.set(key, { count: (failures.get(key)?.count ?? 0) + 1, until: now + WAIT_MS });
}

export function clearFailures(key: string) {
  failures.delete(key);
}
