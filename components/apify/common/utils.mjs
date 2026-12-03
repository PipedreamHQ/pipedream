import { ConfigurationError } from "@pipedream/platform";
import {
  MAX_OUTPUT_BYTES, MAX_URL_LENGTH,
} from "./constants.mjs";

// Errors name the field, not the value: a URL can carry tokens in its query string.
// new URL() accepts hosts with empty labels (e.g. "google..com"), so check explicitly.
export function validateUrl(url) {
  // Web servers commonly reject longer URLs (HTTP 414), and Web Fetch fails on them.
  if (url?.length > MAX_URL_LENGTH) {
    throw new ConfigurationError(`Invalid URL: longer than ${MAX_URL_LENGTH} characters. Use a shorter URL.`);
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new ConfigurationError("Invalid URL: could not be parsed. Use a valid absolute URL like https://example.com.");
  }

  if (![
    "http:",
    "https:",
  ].includes(parsedUrl.protocol)) {
    throw new ConfigurationError("Invalid URL: only http and https protocols are supported. Use a valid absolute URL like https://example.com.");
  }

  if (parsedUrl.hostname.split(".").some((label) => label.length === 0)) {
    throw new ConfigurationError("Invalid URL: the host contains an empty label. Use a valid absolute URL like https://example.com.");
  }
}

// Object props arrive as a JSON string when set through an expression.
export function parseObject(value, label) {
  if (!value) {
    return undefined;
  }
  let parsed = value;
  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch {
      throw new ConfigurationError(`Invalid ${label}: provide a JSON object, e.g. {"Accept-Language": "fr-FR"}.`);
    }
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new ConfigurationError(`Invalid ${label}: provide a JSON object, e.g. {"Accept-Language": "fr-FR"}.`);
  }
  return parsed;
}

// Size of a value as it is serialized (JSON) into the step output. Strings are measured
// with their JSON escaping, so quotes, backslashes and control characters count in full.
export function outputByteSize(value) {
  if (value == null) return 0;
  if (Buffer.isBuffer(value)) return value.length;
  try {
    return Buffer.byteLength(JSON.stringify(value));
  } catch {
    // Unserializable (e.g. circular) -> treat as oversized so we never return it inline.
    return Infinity;
  }
}

// Cuts a string to at most maxBytes of UTF-8 without leaving a split character at the end.
export function truncateToBytes(value, maxBytes) {
  return Buffer.from(value).subarray(0, maxBytes)
    .toString()
    .replace(/�+$/, "");
}

// Cuts a string so that its serialized (JSON-escaped) size is at most maxBytes.
export function truncateToOutputBytes(value, maxBytes) {
  let result = truncateToBytes(value, maxBytes);
  let size = outputByteSize(result);
  while (size > maxBytes && result.length) {
    // Escaping makes the serialized form larger than the raw bytes: shrink proportionally.
    const rawBytes = Buffer.byteLength(result);
    const target = Math.min(rawBytes - 1, Math.floor(rawBytes * maxBytes / size));
    result = truncateToBytes(result, target);
    size = outputByteSize(result);
  }
  return result;
}

// Fits `response` into maxBytes of step output by capping the given formats (keys of
// `response`); the other fields are kept as they are. Formats smaller
// than their fair share are returned whole and their unused budget goes to the larger ones.
// String formats listed in `truncatableFormats` are truncated to their share; any other
// oversized format is left out, as a partial value is unusable, and its budget is shared
// among the formats that are kept. Returns a shallow copy of `response`; when anything was
// cut, it gets `truncated: true` and a `truncatedFormats` list.
export function capFormats(response, formats, truncatableFormats, maxBytes = MAX_OUTPUT_BYTES) {
  const sizes = Object.fromEntries(formats
    .filter((format) => response[format] != null)
    .map((format) => [
      format,
      outputByteSize(response[format]),
    ]));
  const truncatable = (format) => truncatableFormats.includes(format)
    && typeof response[format] === "string";

  // Reserve what the rest of the returned object takes: the other fields, the format keys
  // and the truncation details added below. The formats share what is left, so the whole
  // serialized object fits maxBytes.
  const otherFields = Object.fromEntries(Object.entries(response)
    .filter(([
      key,
    ]) => !(key in sizes)));
  const keyBytes = Object.keys(sizes)
    .reduce((total, format) => total + Buffer.byteLength(JSON.stringify(format)) + 2, 0);
  const detailsBytes = outputByteSize({
    truncated: true,
    truncatedFormats: Object.keys(sizes).map((format) => ({
      format,
      action: "truncated",
      originalBytes: Number.MAX_SAFE_INTEGER,
      maxBytes: Number.MAX_SAFE_INTEGER,
    })),
  });
  const budget = Math.max(0, maxBytes - outputByteSize(otherFields) - keyBytes - detailsBytes);

  // Max-min fair split, smallest format first; repeat without the dropped formats.
  let kept = Object.keys(sizes);
  let caps = {};
  const droppedCaps = {};
  for (;;) {
    caps = {};
    let remaining = budget;
    const bySize = [
      ...kept,
    ].sort((a, b) => sizes[a] - sizes[b]);
    bySize.forEach((format, i) => {
      caps[format] = Math.min(sizes[format], Math.floor(remaining / (bySize.length - i)));
      remaining -= caps[format];
    });
    const dropped = kept
      .filter((format) => sizes[format] > caps[format] && !truncatable(format));
    if (!dropped.length) {
      break;
    }
    dropped.forEach((format) => {
      droppedCaps[format] = caps[format];
    });
    kept = kept.filter((format) => !dropped.includes(format));
  }

  const output = {
    ...response,
  };
  const truncatedFormats = [];
  for (const format of Object.keys(sizes)) {
    const originalBytes = sizes[format];
    const isDropped = format in droppedCaps;
    if (!isDropped && originalBytes <= caps[format]) {
      continue;
    }
    if (isDropped) {
      delete output[format];
    } else {
      output[format] = truncateToOutputBytes(response[format], caps[format]);
    }
    truncatedFormats.push({
      format,
      action: isDropped
        ? "omitted"
        : "truncated",
      originalBytes,
      maxBytes: isDropped
        ? droppedCaps[format]
        : caps[format],
    });
  }

  if (truncatedFormats.length) {
    output.truncated = true;
    output.truncatedFormats = truncatedFormats;
  }
  return output;
}
