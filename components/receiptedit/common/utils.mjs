import {
  ConfigurationError, getFileStream,
} from "@pipedream/platform";
import {
  createWriteStream, existsSync,
} from "fs";
import { pipeline } from "stream/promises";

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

/**
 * Removes unset values (undefined, null or empty text), so they never reach the API
 * and never erase Additional Fields.
 */
export function compact(body) {
  return Object.fromEntries(Object.entries(body).filter(([
    , value,
  ]) => value !== undefined && value !== null && value !== ""));
}

/** Returns a plain object from an object or JSON text, or an empty object for anything else. */
export function asObject(value) {
  const parsed = parseObject(value);
  return parsed && typeof parsed === "object" && !Array.isArray(parsed)
    ? parsed
    : {};
}

/**
 * Builds a seller or buyer object. Fields from Additional Fields come first, so values the
 * caller set in the matching props win, and extra fields such as `street` or `country` stay.
 */
export function mergeParty(extraParty, fields) {
  return party({
    ...asObject(extraParty),
    ...party(fields),
  });
}

/** Reads a stream into a Buffer and stops when it grows past `maxBytes`. */
export async function readStreamToBuffer(stream, maxBytes) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > maxBytes) {
      throw new ConfigurationError(`The file is larger than ${Math.round(maxBytes / 1024 / 1024)} MB.`);
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

/** Picks a `/tmp` path for the file name that does not overwrite an earlier file. */
export function freeTmpPath(fileName) {
  const safeName = String(fileName || "document.pdf").replace(/[^\w.-]+/g, "-");
  const dot = safeName.lastIndexOf(".");
  const base = dot > 0
    ? safeName.slice(0, dot)
    : safeName;
  const ext = dot > 0
    ? safeName.slice(dot)
    : "";
  let filePath = `/tmp/${safeName}`;
  for (let n = 2; existsSync(filePath); n += 1) {
    filePath = `/tmp/${base}-${n}${ext}`;
  }
  return filePath;
}

/** Downloads a file to `/tmp` and returns its path. */
export async function downloadToTmp(url, fileName) {
  const filePath = freeTmpPath(fileName);
  const stream = await getFileStream(url);
  await pipeline(stream, createWriteStream(filePath));
  return filePath;
}

/**
 * Saves a created document to `/tmp`. When the download fails, the document still exists,
 * so the API response is kept and the error is returned next to it instead of failing the step.
 */
export async function saveCreatedDocument($, response) {
  const totals = response.totals || {};
  const total = `total ${totals.total} ${totals.currency || ""}`.trim();
  try {
    const filePath = await downloadToTmp(response.download_url, response.file_name);
    $.export("$summary", `Successfully created ${response.file_name} (${total})`);
    return {
      ...response,
      filePath,
    };
  } catch (error) {
    const reason = error?.message || String(error);
    $.export("$summary", `Created ${response.file_name} (document ${response.document_id}, ${total}), but could not save it to /tmp: ${reason}. Use \`download_url\` (valid 24 hours) to get the file.`);
    return {
      ...response,
      filePath: null,
      downloadError: reason,
    };
  }
}
