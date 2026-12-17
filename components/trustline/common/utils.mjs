import {
  createHmac, timingSafeEqual,
} from "crypto";

const SIGNER = /^\s*(.+?)\s*<\s*([^<>\s]+@[^<>\s]+)\s*>\s*$/;

export function parseSigners(list = [], sequential = false) {
  const items = typeof list === "string"
    ? [
      list,
    ]
    : list;
  return items.filter((s) => String(s).trim()).map((s, i) => {
    const m = SIGNER.exec(String(s));
    if (!m) {
      throw new Error(`Signer "${s}" must look like: Jane Doe <jane@example.com>`);
    }
    return sequential
      ? {
        name: m[1],
        email: m[2],
        order: i + 1,
      }
      : {
        name: m[1],
        email: m[2],
      };
  });
}

export function verifySignature(secret, header, body, nowSec, toleranceSec = 172800) {
  if (!secret || !header) return false;
  const parts = {};
  for (const p of String(header).split(",")) {
    const i = p.indexOf("=");
    if (i > 0) parts[p.slice(0, i).trim()] = p.slice(i + 1).trim();
  }
  const {
    t, v1,
  } = parts;
  if (!t || !v1 || !/^\d+$/.test(t) || !/^[0-9a-f]{64}$/.test(v1)) return false;
  if (Math.abs(nowSec - Number(t)) > toleranceSec) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${body}`)
    .digest();
  return timingSafeEqual(expected, Buffer.from(v1, "hex"));
}
