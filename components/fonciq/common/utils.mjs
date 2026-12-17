import { createHash } from "crypto";

/**
 * Stable Idempotency-Key for a request. The same parts give the same key, so a
 * retried step reuses it and the Fonciq API (24 h key retention) returns the
 * first result instead of creating a duplicate.
 */
export function idempotencyKeyFor(scope, parts) {
  const digest = createHash("sha256")
    .update(JSON.stringify(parts))
    .digest("hex")
    .slice(0, 32);
  return `pd-${scope}-${digest}`;
}
