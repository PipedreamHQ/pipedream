import { ConfigurationError } from "@pipedream/platform";
import { sysId } from "./utils.mjs";

const FIELD_NAME = /^[A-Za-z0-9_]+$/;
const MAX_FIELD_NAME_LENGTH = 255;
const MAX_VALUE_LENGTH = 32_768;
const MAX_JSON_LENGTH = 131_072;
const MAX_FORM_VALUES = 1_000;

function boundedString(value, label) {
  const string = String(value ?? "");
  if (string.length > MAX_VALUE_LENGTH) {
    throw new ConfigurationError(`\`${label}\` cannot exceed ${MAX_VALUE_LENGTH} characters.`);
  }
  return string;
}

export function fieldName(value, label) {
  const name = String(value ?? "").trim();
  if (
    !name
    || name.length > MAX_FIELD_NAME_LENGTH
    || !FIELD_NAME.test(name)
  ) {
    throw new ConfigurationError(`\`${label}\` must be a ServiceNow field name containing only letters, numbers, and underscores.`);
  }
  return name;
}

export function optionalSysId(value, label) {
  return value == null || String(value).trim() === ""
    ? undefined
    : sysId(value, label);
}

export function formValues(value, label) {
  const raw = typeof value === "string"
    ? value
    : JSON.stringify(value);
  if (!raw || raw.length > MAX_JSON_LENGTH) {
    throw new ConfigurationError(`\`${label}\` must be JSON no larger than ${MAX_JSON_LENGTH} characters.`);
  }

  let parsed;
  try {
    parsed = typeof value === "string"
      ? JSON.parse(value)
      : value;
  } catch {
    throw new ConfigurationError(`\`${label}\` must be a valid JSON array.`);
  }
  if (!Array.isArray(parsed) || parsed.length > MAX_FORM_VALUES) {
    throw new ConfigurationError(`\`${label}\` must be a JSON array with at most ${MAX_FORM_VALUES} entries.`);
  }

  return parsed.map((entry, index) => {
    if (
      !entry
      || typeof entry !== "object"
      || Array.isArray(entry)
      || typeof entry.name !== "string"
      || typeof entry.value !== "string"
      || Object.keys(entry).some((key) => key !== "name" && key !== "value")
    ) {
      throw new ConfigurationError(`\`${label}[${index}]\` must contain only string \`name\` and \`value\` fields.`);
    }
    return {
      name: fieldName(entry.name, `${label}[${index}].name`),
      value: boundedString(entry.value, `${label}[${index}].value`),
    };
  });
}

export function changedValue(value) {
  return boundedString(value, "Changed Value");
}

export function serializedFormValues(value, label) {
  return JSON.stringify(formValues(value, label));
}
