import crypto from "crypto";

const SIGNATURE_TOLERANCE_SECONDS = 300;

/**
 * Turns a recipient value into a list of numbers. Accepts one number, a list
 * separated by commas, semicolons or new lines, or an array. Duplicates and
 * empty entries are dropped.
 */
function parseRecipients(value) {
  const raw = Array.isArray(value)
    ? value
    : String(value ?? "").split(/[,;\n\r]+/);
  const seen = new Set();
  const result = [];
  for (const entry of raw) {
    const number = String(entry ?? "").trim();
    if (number !== "" && !seen.has(number)) {
      seen.add(number);
      result.push(number);
    }
  }
  return result;
}

/**
 * A stable event id of at most 64 characters: the SHA-256 of the message id and
 * its status, so long ids never exceed the limit and each status stays distinct.
 */
function eventId(messageId, status) {
  return crypto.createHash("sha256").update(`${messageId}\u0000${status}`)
    .digest("hex");
}

/**
 * Checks an X-Wayvz-Signature header: t=<unix seconds>,v1=<hex HMAC-SHA256
 * of "<t>.<raw body>">. Returns { ok, reason }.
 */
function verifySignature({
  rawBody, header, secret, nowSeconds,
}) {
  if (!secret) {
    return {
      ok: false,
      reason: "no webhook secret is set",
    };
  }
  if (!header) {
    return {
      ok: false,
      reason: "missing X-Wayvz-Signature header",
    };
  }
  const parts = {};
  for (const piece of String(header).split(",")) {
    const index = piece.indexOf("=");
    if (index > 0) {
      parts[piece.slice(0, index).trim()] = piece.slice(index + 1).trim();
    }
  }
  const t = Number(parts.t);
  if (!Number.isInteger(t) || t <= 0) {
    return {
      ok: false,
      reason: "signature has no valid timestamp",
    };
  }
  const now = nowSeconds ?? Math.floor(Date.now() / 1000);
  if (Math.abs(now - t) > SIGNATURE_TOLERANCE_SECONDS) {
    return {
      ok: false,
      reason: "signature timestamp is older than 5 minutes",
    };
  }
  const expected = crypto
    .createHmac("sha256", String(secret))
    .update(`${t}.`)
    .update(String(rawBody ?? ""))
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(String(parts.v1 || "").toLowerCase(), "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return {
      ok: false,
      reason: "signature does not match",
    };
  }
  return {
    ok: true,
  };
}

export default {
  parseRecipients,
  verifySignature,
  eventId,
};
