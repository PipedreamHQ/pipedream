import { ConfigurationError } from "@pipedream/platform";

// Types a JSON Schema property declares, through `type`, `anyOf` and `oneOf`, without `null`.
function declaredTypes(schema) {
  const types = new Set();
  const add = (s) => {
    if (!s || typeof s !== "object") {
      return;
    }
    const type = s.type;
    if (Array.isArray(type)) {
      type.forEach((t) => types.add(t));
    } else if (type) {
      types.add(type);
    }
    (s.anyOf ?? []).forEach(add);
    (s.oneOf ?? []).forEach(add);
  };
  add(schema);
  types.delete("null");
  return types;
}

// Converts a string typed into the form only when the contract declares a non-string type for it.
function convertValue(value, schema) {
  if (typeof value !== "string") {
    return value;
  }
  const types = declaredTypes(schema);
  if (types.size === 0 || types.has("string")) {
    return value;
  }
  const text = value.trim();
  if ((types.has("integer") || types.has("number")) && text !== "") {
    const number = Number(text);
    if (Number.isFinite(number)) {
      return number;
    }
  }
  if (types.has("boolean") && (text === "true" || text === "false")) {
    return text === "true";
  }
  if (types.has("array") || types.has("object")) {
    try {
      const parsed = JSON.parse(text);
      if (parsed !== null && typeof parsed === "object") {
        return parsed;
      }
    } catch {
      // Not JSON: send the text as typed and let the API's validation explain.
    }
  }
  return value;
}

/**
 * Builds the `input` body of a catalog run.
 * A serialized JSON string is parsed as is. For an object, each string value keeps its text
 * unless the endpoint contract's `input_schema` declares a number, boolean, array or object for it.
 */
export function parseInput(input, inputSchema = {}) {
  if (!input) {
    return {};
  }
  if (typeof input === "string") {
    try {
      return JSON.parse(input);
    } catch {
      throw new ConfigurationError("**Input** must be a JSON object.");
    }
  }
  const properties = inputSchema?.properties ?? {};
  return Object.fromEntries(Object.entries(input).map(([
    name,
    value,
  ]) => [
    name,
    convertValue(value, properties[name]),
  ]));
}
