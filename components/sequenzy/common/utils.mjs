import { ConfigurationError } from "@pipedream/platform";

export const parseObject = (obj, fieldName = "Object") => {
  if (obj === undefined || obj === null || obj === "") {
    return undefined;
  }

  let parsed = obj;
  if (typeof obj === "string") {
    try {
      parsed = JSON.parse(obj);
    } catch {
      throw new ConfigurationError(`${fieldName} must be a valid JSON object.`);
    }
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new ConfigurationError(`${fieldName} must be a JSON object.`);
  }

  return parsed;
};
