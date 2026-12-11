import { ConfigurationError } from "@pipedream/platform";

function parseList(value) {
  if (value === undefined || value === null || value === "") {
    return [];
  }
  const list = Array.isArray(value)
    ? value
    : [
      value,
    ];
  return list.map((item) => String(item).trim()).filter(Boolean);
}

function parseObject(value, label) {
  if (value === undefined || value === null || value === "") {
    return {};
  }
  let parsed = value;
  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch (e) {
      throw new ConfigurationError(`${label} must be valid JSON`);
    }
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new ConfigurationError(`${label} must be a JSON object`);
  }
  return parsed;
}

export default {
  parseList,
  parseObject,
};
