import crypto from "crypto";

/**
 * Normalizes a `string[]` prop. A custom expression can deliver the array as a
 * JSON string (`"[\"a\",\"b\"]"`) or as a single plain value. Returns
 * `undefined` when there is nothing to send.
 */
export const parseArray = (value) => {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }
  let parsed = value;
  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch (e) {
      parsed = value;
    }
  }
  const items = (Array.isArray(parsed)
    ? parsed
    : [
      parsed,
    ])
    .map((item) => String(item).trim())
    .filter(Boolean);
  return items.length
    ? items
    : undefined;
};

/**
 * Parses an `X-Reachium-Signature` header (`t=<unix seconds>,v1=<hex hmac>`).
 */
export const parseSignatureHeader = (header) => {
  const parts = {};
  for (const pair of String(header ?? "").split(",")) {
    const index = pair.indexOf("=");
    if (index > 0) {
      parts[pair.slice(0, index).trim()] = pair.slice(index + 1).trim();
    }
  }
  return {
    timestamp: parts.t,
    signature: parts.v1,
  };
};

/**
 * Verifies a Reachium webhook delivery. The signature is the hex HMAC-SHA256
 * of `<t>.<raw body>`, keyed with the endpoint's full `whsec_...` secret.
 */
export const isValidSignature = ({
  header, rawBody, secret, toleranceSeconds,
}) => {
  const {
    timestamp, signature,
  } = parseSignatureHeader(header);
  if (!secret || !timestamp || !signature || typeof rawBody !== "string") {
    return false;
  }
  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(age) || age > toleranceSeconds) {
    return false;
  }
  const expected = crypto.createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`, "utf8")
    .digest("hex");
  const expectedBuffer = Buffer.from(expected, "utf8");
  const receivedBuffer = Buffer.from(signature, "utf8");
  return expectedBuffer.length === receivedBuffer.length
    && crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
};
