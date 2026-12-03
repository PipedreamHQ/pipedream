import { ConfigurationError } from "@pipedream/platform";

const isEmpty = (value) => value === undefined
  || value === null
  || (typeof value === "string" && value.trim() === "");

/**
 * Builds a query string object for the Taplio API. Empty values are dropped
 * because the API rejects empty optional parameters, and arrays are sent as
 * repeated keys (`?country=France&country=Spain`), the only list format the
 * API accepts.
 */
function buildSearchParams(params = {}) {
  const searchParams = new URLSearchParams();
  for (const [
    key,
    value,
  ] of Object.entries(params)) {
    const values = Array.isArray(value)
      ? value
      : [
        value,
      ];
    for (const item of values) {
      if (!isEmpty(item)) {
        searchParams.append(key, String(item).trim());
      }
    }
  }
  return searchParams;
}

/**
 * Removes empty values from a request body.
 */
function cleanObject(obj = {}) {
  return Object.fromEntries(
    Object.entries(obj)
      .map(([
        key,
        value,
      ]) => [
        key,
        typeof value === "string"
          ? value.trim()
          : value,
      ])
      .filter(([
        , value,
      ]) => !isEmpty(value)),
  );
}

/**
 * Accepts an array, a JSON array string or a comma separated string.
 */
function parseList(value) {
  if (isEmpty(value)) {
    return [];
  }
  if (Array.isArray(value)) {
    return value.filter((item) => !isEmpty(item));
  }
  const str = String(value).trim();
  if (str.startsWith("[")) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) {
        return parsed.filter((item) => !isEmpty(item));
      }
    } catch {
      // fall through to comma separated parsing
    }
  }
  return str.split(",").map((item) => item.trim())
    .filter(Boolean);
}

/**
 * The analytics endpoint only accepts dates as `YYYY-MM-DD`.
 */
function toDate(value, label) {
  if (isEmpty(value)) {
    return undefined;
  }
  const str = String(value).trim();
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) {
    return match[1];
  }
  const date = new Date(str);
  if (Number.isNaN(date.getTime())) {
    throw new ConfigurationError(`\`${label}\` must be a date such as \`2026-05-04\`.`);
  }
  return date.toISOString().slice(0, 10);
}

/**
 * Taplio expects the public username at the end of a profile URL.
 */
function toUsername(value) {
  const raw = String(value ?? "").trim();
  const match = raw.match(/linkedin\.com\/in\/([^/?#]+)/i);
  return decodeURIComponent(match
    ? match[1]
    : raw.replace(/\/+$/, ""));
}

/**
 * Shortens a text for dropdown labels.
 */
function truncate(text = "", length = 60) {
  const str = String(text ?? "").replace(/\s+/g, " ")
    .trim();
  return str.length > length
    ? `${str.slice(0, length - 3)}...`
    : str;
}

/**
 * Encodes an identifier for use in a URL path.
 */
function encode(value) {
  return encodeURIComponent(String(value).trim());
}

export default {
  isEmpty,
  truncate,
  encode,
  buildSearchParams,
  cleanObject,
  parseList,
  toDate,
  toUsername,
};
