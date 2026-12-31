const BEARER_PREFIX_REGEX = /^bearer\s+/i;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MISSING_KEY_MESSAGE =
  "Missing WikiVectors API key. Connect your WikiVectors account or set WIKIVECTORS_KEY (or WIKIVECTORS_API_KEY). Get 1,000 free searches/month at https://wikivectors.com/account.";

export function cleanApiKey(raw) {
  let value = "";
  if (typeof raw === "string") {
    value = raw.trim();
  }
  if (
    value.length >= 2
    && (value[0] === "\"" || value[0] === "'")
    && value[value.length - 1] === value[0]
  ) {
    value = value.slice(1, -1)
      .trim();
  }
  if (BEARER_PREFIX_REGEX.test(value)) {
    value = value.replace(BEARER_PREFIX_REGEX, "")
      .trim();
  }
  if (
    value.length >= 2
    && (value[0] === "\"" || value[0] === "'")
    && value[value.length - 1] === value[0]
  ) {
    value = value.slice(1, -1)
      .trim();
  }
  return value;
}

export function resolveApiKey(auth, env = process.env) {
  let safeEnv = {};
  if (env && typeof env === "object") {
    safeEnv = env;
  }
  const key = cleanApiKey(auth?.api_key)
    || cleanApiKey(safeEnv.WIKIVECTORS_KEY)
    || cleanApiKey(safeEnv.WIKIVECTORS_API_KEY);
  if (!key) {
    throw new Error(MISSING_KEY_MESSAGE);
  }
  return key;
}

export function validateAsOf(rawAsOf) {
  if (rawAsOf === undefined || rawAsOf === null || rawAsOf === "") {
    return undefined;
  }
  if (typeof rawAsOf !== "string") {
    throw new Error("Invalid asOf: expected a YYYY-MM-DD date string.");
  }
  const trimmed = rawAsOf.trim();
  if (!trimmed) {
    return undefined;
  }
  if (!DATE_REGEX.test(trimmed)) {
    throw new Error("Invalid asOf: expected YYYY-MM-DD format (for example, 2020-06-01).");
  }
  const parsed = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Invalid asOf: not a valid calendar date.");
  }
  const isoDate = parsed.toISOString()
    .slice(0, 10);
  if (isoDate !== trimmed) {
    throw new Error("Invalid asOf: not a valid calendar date.");
  }
  return trimmed;
}

export function cleanObject(obj) {
  const result = {};
  for (const [
    key,
    value,
  ] of Object.entries(obj || {})) {
    if (value !== undefined && value !== null && value !== "") {
      result[key] = value;
    }
  }
  return result;
}

export function normalizeStringList(value) {
  if (value === undefined || value === null || value === "") {
    return [];
  }
  let items = [];
  if (Array.isArray(value)) {
    items = value;
  } else if (typeof value === "string") {
    items = value.split(/[\n,]+/);
  } else {
    items = [
      value,
    ];
  }
  return items
    .map((item) => {
      if (typeof item === "string") {
        return item.trim();
      }
      return String(item)
        .trim();
    })
    .filter(Boolean);
}

export function parseMinMatch(rawMinMatch) {
  if (rawMinMatch === undefined || rawMinMatch === null || rawMinMatch === "") {
    return undefined;
  }
  const trimmed = typeof rawMinMatch === "string"
    ? rawMinMatch.trim()
    : String(rawMinMatch);
  if (!trimmed) {
    return undefined;
  }
  const numeric = Number(trimmed);
  if (!Number.isFinite(numeric) || numeric < 0 || numeric > 1) {
    throw new Error("Invalid minMatch: expected a number between 0 and 1 (for example, 0.5).");
  }
  return numeric;
}
