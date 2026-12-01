import crypto from "node:crypto";
import { ConfigurationError } from "@pipedream/platform";
import { WEBHOOK_TOLERANCE_SECONDS } from "./constants.mjs";

export function parseObject(value) {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    throw new ConfigurationError(`Expected a JSON object, got: ${String(value).slice(0, 80)}`);
  }
}

export function compact(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([
    , v,
  ]) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0)));
}

export function toNumber(value, label) {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string") {
    value = value.trim();
    if (value === "") return undefined;
  }
  const n = Number(value);
  if (!Number.isFinite(n)) throw new ConfigurationError(`${label} must be a number, got "${value}"`);
  return n;
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getHeader(headers = {}, name) {
  const lower = name.toLowerCase();
  for (const [
    k,
    v,
  ] of Object.entries(headers)) {
    if (k.toLowerCase() === lower) return Array.isArray(v)
      ? v[0]
      : v;
  }
  return undefined;
}

/**
 * Verify `Crossly-Signature: t=<unix>,v1=<hex HMAC-SHA256(secret, "t.rawBody")>`.
 * Returns true only for a fresh, matching signature.
 */
export function verifySignature(rawBody, header, secret, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (!header || !secret || typeof rawBody !== "string") return false;
  let t = null;
  const signatures = [];
  for (const part of String(header).split(",")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const value = part.slice(eq + 1).trim();
    if (key === "t" && /^\d+$/.test(value)) t = Number(value);
    if (key === "v1" && /^[0-9a-f]+$/i.test(value)) signatures.push(value);
  }
  if (t === null || !signatures.length) return false;
  if (Math.abs(nowSeconds - t) > WEBHOOK_TOLERANCE_SECONDS) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${t}.${rawBody}`)
    .digest();
  return signatures.some((signature) => {
    const received = Buffer.from(signature, "hex");
    return received.length === expected.length && crypto.timingSafeEqual(received, expected);
  });
}

export function inventoryBody(self) {
  // `additionalFields` is merged after compacting so explicit clears such as
  // `{"supplier": null}` reach the API.
  return {
    ...compact({
    defaultTitle: self.defaultTitle,
    originalPrice: toNumber(self.originalPrice, "Original Price"),
    brand: self.brand,
    size: self.size,
    condition: self.condition,
    sku: self.sku,
    quantity: self.quantity,
    images: self.images,
    tags: self.tags,
    notes: self.notes,
    }),
    ...parseObject(self.additionalFields),
  };
}
