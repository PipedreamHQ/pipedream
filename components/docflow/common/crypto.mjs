import {
  createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual,
} from "crypto";

/**
 * DocFlow is end-to-end encrypted: the API only ever receives ciphertext.
 * These components therefore encrypt the document locally (inside the
 * Pipedream execution) with a fresh AES-256-GCM key per process. The key is
 * never sent to DocFlow — it rides in the signing link's URL fragment, and
 * the send action returns it so the workflow can store it (it is needed
 * later to decrypt the signed PDF). Same scheme as the DocFlow n8n node.
 */

export function encryptDocumentPayload(payloadJson) {
  const key = randomBytes(32);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(payloadJson, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  // WebCrypto AES-GCM appends the 16-byte tag to the ciphertext; match that.
  const cipherText = Buffer.concat([
    encrypted,
    tag,
  ]).toString("base64");
  return {
    cipherText,
    cipherIv: iv.toString("base64"),
    keyB64Url: key.toString("base64url"),
    keyCheck: createHash("sha256").update(key).digest("hex").slice(0, 16),
  };
}

export function decryptDocumentBytes(cipherTextB64, cipherIvB64, keyB64Url) {
  const key = Buffer.from(keyB64Url, "base64url");
  const data = Buffer.from(cipherTextB64, "base64");
  const tag = data.subarray(data.length - 16);
  const encrypted = data.subarray(0, data.length - 16);
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(cipherIvB64, "base64"));
  decipher.setAuthTag(tag);
  return Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);
}

/** Rough PDF page count (counts /Type /Page objects) for field placement. */
export function countPdfPages(pdf) {
  const text = pdf.toString("latin1");
  const matches = text.match(/\/Type\s*\/Page(?![a-zA-Z])/g);
  return Math.max(1, matches ? matches.length : 1);
}

/** Default signature + date fields stacked at the bottom of the last page. */
export function defaultSignatureFields(signers, pageCount) {
  const fields = [];
  signers.forEach((signer, index) => {
    if ((signer.role ?? "signer") !== "signer") return;
    const y = Math.max(0.02, 0.88 - index * 0.09);
    fields.push({
      id: `sig-${index}`,
      type: "signature",
      assignee: index,
      required: true,
      label: "Signature",
      page: pageCount - 1,
      x: 0.08,
      y,
      w: 0.34,
      h: 0.055,
    });
    fields.push({
      id: `date-${index}`,
      type: "sign_date",
      assignee: index,
      required: true,
      label: "Date of signing",
      page: pageCount - 1,
      x: 0.55,
      y,
      w: 0.2,
      h: 0.055,
    });
  });
  return fields;
}

/** Append the document key to a signing link's fragment (never sent to DocFlow). */
export function withKeyFragment(url, keyB64Url) {
  if (typeof url !== "string" || url.includes("k=")) return url;
  return url.includes("#")
    ? `${url}?k=${keyB64Url}`
    : `${url}#k=${keyB64Url}`;
}

/** Verify a DocFlow webhook delivery: x-docflow-signature = sha256=HMAC(body). */
export function verifyWebhookSignature(rawBody, signatureHeader, secret) {
  if (!secret || !signatureHeader) return false;
  const expected = "sha256=" + createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signatureHeader).trim());
  return a.length === b.length && timingSafeEqual(a, b);
}

export const PROCESS_EVENTS = [
  "process.sent",
  "process.opened",
  "process.signed",
  "process.approved",
  "process.completed",
  "process.delivered",
  "process.declined",
  "process.expired",
  "process.cancelled",
  "process.purged",
  "process.reminder",
];
