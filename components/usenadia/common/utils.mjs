import { ConfigurationError } from "@pipedream/platform";

/**
 * Accepts an object, an array, or the same thing passed as a JSON string
 * (what a step export or a typed-in value often is). Strings that are not
 * JSON are returned as they are; an empty string becomes `undefined`.
 * @param {*} value - The value to parse
 * @returns {*} The parsed value
 */
export function parseObject(value) {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (Array.isArray(value)) {
    return value.map((item) => parseObject(item));
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      return undefined;
    }
    if (/^[[{]/.test(trimmed)) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  }
  return value;
}

/**
 * Same as `parseObject`, but the result must be a plain object.
 * @param {*} value - An object or a JSON string of one
 * @param {string} label - The prop label, for the error message
 * @returns {object|undefined} The object
 */
export function parseJsonObject(value, label) {
  const parsed = parseObject(value);
  if (parsed === undefined) {
    return undefined;
  }
  if (typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new ConfigurationError(`**${label}** must be a JSON object, for example \`{ "post_type": "post" }\``);
  }
  return parsed;
}

/**
 * The channel settings of a post. An object prop filled in the UI holds
 * strings only, so `"true"` and `"false"` become booleans, and a value
 * written as a JSON object or array is parsed.
 * @param {object|string} value - The settings, or a JSON string of them
 * @returns {object} The settings
 */
export function parseSettings(value) {
  const settings = parseJsonObject(value, "Channel Settings") || {};
  return Object.fromEntries(Object.entries(settings).map(([
    key,
    item,
  ]) => {
    if (item === "true" || item === "false") {
      return [
        key,
        item === "true",
      ];
    }
    return [
      key,
      typeof item === "string"
        ? parseObject(item) ?? item
        : item,
    ];
  }));
}

/**
 * Turns a date into the UTC ISO 8601 string the API takes. A date written
 * without an offset (`2027-01-15T10:00:00`, which is also how the free-slot
 * route answers) is read as UTC.
 * @param {string} value - The date
 * @param {string} label - The prop label, for the error message
 * @returns {string} The UTC ISO 8601 date
 */
export function toIsoDate(value, label = "Date") {
  const raw = String(value).trim();
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(raw);
  const withTime = /T\d{2}:\d{2}/.test(raw);
  const date = new Date(withTime && !hasZone
    ? `${raw}Z`
    : raw);
  if (Number.isNaN(date.getTime())) {
    throw new ConfigurationError(`**${label}** must be an ISO 8601 date, for example \`2027-01-15T10:00:00Z\``);
  }
  return date.toISOString();
}

/**
 * The API stores the post text as HTML. Plain text is wrapped in paragraphs
 * so its line breaks survive; HTML is passed through (the server sanitizes it).
 * @param {string} content - The post text
 * @returns {string} The post HTML
 */
export function toPostHtml(content) {
  const trimmed = (content ?? "").trim();
  if (!trimmed) {
    return "";
  }
  if (/^<[a-z][\s\S]*>/i.test(trimmed)) {
    return trimmed;
  }
  return trimmed
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph.replace(/\n/g, "<br />")}</p>`)
    .join("");
}

/**
 * Media already in the library, as the Upload actions return them: objects
 * (or JSON strings of objects) with both `id` and `path`, which a post needs.
 * @param {Array|string} value - The media
 * @returns {Array<object>} The media references of a post
 */
export function parseMedia(value) {
  const parsed = parseObject(value);
  if (parsed === undefined) {
    return [];
  }
  const list = Array.isArray(parsed)
    ? parsed
    : [
      parsed,
    ];
  return list.filter((item) => item !== undefined).map((item) => {
    if (!item || typeof item !== "object" || !item.id || !item.path) {
      throw new ConfigurationError("Each entry of **Uploaded Media** must be an object with `id` and `path`: pass the output of the **Upload File** or **Upload Media from URL** action");
    }
    return {
      id: String(item.id),
      path: String(item.path),
      ...(item.alt
        ? {
          alt: String(item.alt),
        }
        : {}),
      ...(item.thumbnail
        ? {
          thumbnail: String(item.thumbnail),
        }
        : {}),
    };
  });
}
