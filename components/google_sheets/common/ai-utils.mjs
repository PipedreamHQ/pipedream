import { ConfigurationError } from "@pipedream/platform";

/**
 * Utilities for AI-optimized Google Sheets tools.
 * Handles header-to-object and object-to-array conversions
 * so LLMs can pass rows as JSON objects with header keys.
 */

/**
 * Get headers (row 1) from a worksheet.
 * @param {object} app - the Google Sheets app instance
 * @param {string} spreadsheetId - the spreadsheet ID
 * @param {string} sheetName - the worksheet name
 * @returns {string[]} array of header values
 */
export async function getHeaders(app, spreadsheetId, sheetName) {
  const escaped = sheetName.replace(/'/g, "''");
  const range = `'${escaped}'!1:1`;
  const { values } = await app.getSpreadsheetValues(
    spreadsheetId,
    range,
  );
  return values?.[0] || [];
}

function normalizeHeader(value) {
  return String(value ?? "").trim()
    .toLowerCase();
}

/**
 * Find every column a row-object key could refer to. Exact
 * matches win; otherwise the key matches headers
 * case-insensitively, ignoring surrounding spaces.
 * @param {string[]} headers - column headers
 * @param {string} key - a key from the row object
 * @returns {number[]} matching column indexes
 */
function findHeaderIndexes(headers, key) {
  const exact = [];
  headers.forEach((header, i) => {
    if (header === key) exact.push(i);
  });
  if (exact.length) return exact;

  const target = normalizeHeader(key);
  if (!target) return [];
  const loose = [];
  headers.forEach((header, i) => {
    if (normalizeHeader(header) === target) loose.push(i);
  });
  return loose;
}

/**
 * Map a row object's keys to column indexes. Throws, naming
 * the offending keys, if any key matches no header, matches
 * more than one header, or shares a column with another key,
 * so callers can validate before writing anything.
 * @param {string[]} headers - column headers
 * @param {object} rowObj - row data as {headerKey: value}
 * @param {string} [context] - prefix for error messages,
 *   e.g. `Row 3`
 * @returns {Map<number, string>} column index -> cell value
 */
export function mapRowObjectToColumns(headers, rowObj, context) {
  const prefix = context
    ? `${context}: `
    : "";
  const columns = new Map();
  const keyByIndex = new Map();
  const unknownKeys = [];

  for (const [
    key,
    value,
  ] of Object.entries(rowObj)) {
    if (value === undefined) continue;

    const indexes = findHeaderIndexes(headers, key);
    if (!indexes.length) {
      unknownKeys.push(key);
      continue;
    }
    if (indexes.length > 1) {
      throw new ConfigurationError(
        `${prefix}Column "${key}" matches more than one header`
        + ` (${indexes.map((i) => `"${headers[i]}"`).join(", ")}).`
        + " Rename the duplicate headers or pass the row as an"
        + " array of positional values.",
      );
    }

    const [
      index,
    ] = indexes;
    if (keyByIndex.has(index)) {
      throw new ConfigurationError(
        `${prefix}Keys "${keyByIndex.get(index)}" and "${key}"`
        + ` both refer to column "${headers[index]}".`
        + " Pass only one of them.",
      );
    }
    keyByIndex.set(index, key);
    columns.set(index, value !== null
      ? String(value)
      : "");
  }

  if (unknownKeys.length) {
    const available = headers.filter((h) => normalizeHeader(h));
    throw new ConfigurationError(
      `${prefix}${unknownKeys.length === 1
        ? "Column"
        : "Columns"} ${unknownKeys.map((k) => `"${k}"`).join(", ")}`
      + " not found. Available headers:"
      + ` ${available.join(", ") || "(none)"}`,
    );
  }

  return columns;
}

/**
 * Convert a row object (header keys) to a positional array.
 * Missing columns get empty string. Keys are matched to
 * headers as described in `mapRowObjectToColumns`, and an
 * unknown key throws.
 * @param {string[]} headers - column headers
 * @param {object} rowObj - row data as {headerKey: value}
 * @param {string} [context] - prefix for error messages
 * @returns {string[]} positional array of values
 */
export function rowObjectToArray(headers, rowObj, context) {
  const columns = mapRowObjectToColumns(headers, rowObj, context);
  return headers.map((_, i) => (columns.has(i)
    ? columns.get(i)
    : ""));
}

/**
 * Convert rows (array of arrays) to array of objects using
 * headers. Each object also gets a _rowNumber field.
 * @param {string[]} headers - column headers from row 1
 * @param {Array[]} rows - data rows (without header row)
 * @param {number} startRow - the starting row number
 *   (default 2, since row 1 is headers)
 * @returns {object[]} array of row objects
 */
export function rowsToObjects(headers, rows, startRow = 2) {
  return rows.map((row, index) => {
    const obj = {};
    headers.forEach((header, i) => {
      if (header) {
        obj[header] = row[i] !== undefined
          ? row[i]
          : "";
      }
    });
    obj._rowNumber = startRow + index;
    return obj;
  });
}

/**
 * Parse a row input that can be either an object (header keys)
 * or an array (positional values).
 * @param {string[]} headers - column headers
 * @param {object|Array} row - row data
 * @param {string} [context] - prefix for error messages
 * @returns {string[]} positional array of values
 */
export function parseRowInput(headers, row, context) {
  if (Array.isArray(row)) {
    return row.map((v) => (v !== undefined && v !== null
      ? String(v)
      : ""));
  }
  if (typeof row === "object" && row !== null) {
    return rowObjectToArray(headers, row, context);
  }
  throw new Error(
    "Each row must be an object (header keys) or an array"
    + " (positional values).",
  );
}
