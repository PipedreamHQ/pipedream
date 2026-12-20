import { ConfigurationError } from "@pipedream/platform";

const AMOUNT_PATTERN = /^\d+(?:\.\d{1,2})?$/;

export function parsePositiveAmount(rawValue, fieldName = "Amount") {
  const normalized = typeof rawValue === "number"
    ? String(rawValue)
    : typeof rawValue === "string"
      ? rawValue.trim()
      : "";

  if (!AMOUNT_PATTERN.test(normalized)) {
    throw new ConfigurationError(
      `${fieldName} must be a positive decimal number with up to 2 decimal places (e.g. 450.00).`,
    );
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new ConfigurationError(
      `${fieldName} must be greater than 0.`,
    );
  }

  return parsed;
}
