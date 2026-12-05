/* Simple per-visitor limit (in memory). Keys are hashed IP addresses, never stored. */
const hits = new Map<string, number[]>();

/** True if this key has used up `max` requests in the last `windowMs`. */
export function limited(key: string, max = 20, windowMs = 10 * 60_000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.size > 5000) hits.clear();
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}
