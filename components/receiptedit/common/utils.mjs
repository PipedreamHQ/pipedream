import { ConfigurationError } from "@pipedream/platform";

export function parseObject(value) {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  if (Array.isArray(value)) {
    return value.map(parseObject);
  }
  return value;
}

export function parseItems(items) {
  const parsed = parseObject(items);
  const list = Array.isArray(parsed)
    ? parsed
    : [
      parsed,
    ];
  if (!list.length || list.some((item) => !item || typeof item !== "object" || !item.description)) {
    throw new ConfigurationError("Each item must be a JSON object with at least a `description`, e.g. `{\"description\": \"Logo design\", \"quantity\": 1, \"unit_price\": 450}`.");
  }
  return list;
}

export function parseNumber(value, label) {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }
  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw new ConfigurationError(`${label} must be a number, e.g. \`8.25\`.`);
  }
  return number;
}

/** Builds a party object (seller, buyer) and leaves out empty fields. */
export function party(fields) {
  const result = {};
  for (const [
    key,
    value,
  ] of Object.entries(fields)) {
    if (value !== undefined && value !== null && value !== "") {
      result[key] = value;
    }
  }
  return Object.keys(result).length
    ? result
    : undefined;
}

/** Removes undefined values so the API does not see empty fields. */
export function compact(body) {
  return Object.fromEntries(Object.entries(body).filter(([
    , value,
  ]) => value !== undefined));
}
