/**
 * SBA Portal — Community Project
 * Tiny in-memory rate limiter for the authentication endpoints.
 * Per instance (fine for a single Next.js server); swap for Redis or
 * an edge limiter when running multiple instances.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

function clientKey(request: Request, scope: string): string {
  const fwd =
    request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "";
  const ip = fwd.split(",")[0].trim() || "unknown";
  return `${scope}:${ip}`;
}

/**
 * Returns true (and consumes a slot) when the caller is under the limit.
 * Default: `max` attempts per `windowMs` milliseconds.
 */
export function allow(
  request: Request,
  scope: string,
  max = 10,
  windowMs = 5 * 60 * 1000
): boolean {
  const key = clientKey(request, scope);
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= max) {
    return false;
  }
  bucket.count += 1;
  return true;
}

/** Clear a caller's bucket after a successful sign-in. */
export function reset(request: Request, scope: string): void {
  buckets.delete(clientKey(request, scope));
}

/**
 * Identifier-scoped limiter (independent of IP). Use for per-account
 * throttles so an attacker rotating X-Forwarded-For cannot bypass the
 * per-IP bucket: the account itself gets locked after `max` failures.
 */
export function allowKey(key: string, max = 5, windowMs = 15 * 60 * 1000): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= max) {
    return false;
  }
  bucket.count += 1;
  return true;
}

/** Clear an identifier-scoped bucket (after a successful sign-in). */
export function resetKey(key: string): void {
  buckets.delete(key);
}
