import { ConfigurationError } from "@pipedream/platform";

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function convertScalarOrRecord(field, value) {
  if (value === null || value === undefined) {
    return null;
  }
  switch (field.type) {
  case "RECORD":
  case "STRUCT":
    // eslint-disable-next-line no-use-before-define
    return convertRow(field.fields || [], value);
  case "INTEGER":
  case "INT64": {
    const num = Number(value);
    // keep integers beyond 2^53 as strings to avoid precision loss
    return Number.isSafeInteger(num)
      ? num
      : value;
  }
  case "FLOAT":
  case "FLOAT64":
    return Number(value);
  case "BOOLEAN":
  case "BOOL":
    return value === true || value === "true";
  default:
    // STRING, BYTES (base64), NUMERIC / BIGNUMERIC (kept as strings for
    // precision), DATE, TIME, DATETIME, TIMESTAMP (ISO 8601), GEOGRAPHY, JSON
    return value;
  }
}

function convertValue(field, value) {
  if (field.mode === "REPEATED") {
    return (Array.isArray(value)
      ? value
      : []).map(({ v }) => convertScalarOrRecord(field, v));
  }
  return convertScalarOrRecord(field, value);
}

function convertRow(fields, row) {
  const cells = row?.f ?? [];
  return Object.fromEntries(fields.map((field, i) => [
    field.name,
    convertValue(field, cells[i]?.v),
  ]));
}

/**
 * Converts BigQuery REST rows (`{ f: [{ v }] }`) into plain objects keyed by
 * column name, using the table or result schema.
 */
export function convertRows(schema, rows) {
  const fields = schema?.fields ?? [];
  return (rows ?? []).map((row) => convertRow(fields, row));
}

/**
 * Reduces a schema field to the properties useful to a caller, recursing into
 * nested RECORD fields.
 */
export function formatFields(fields) {
  return (fields ?? []).map(({
    name, type, mode, description, fields: nested,
  }) => ({
    name,
    type,
    mode: mode ?? "NULLABLE",
    ...(description && {
      description,
    }),
    ...(nested && {
      fields: formatFields(nested),
    }),
  }));
}

/**
 * Parses the `rows` prop of Insert Rows (an array of JSON object strings, or
 * of objects) into the `{ json }` wrapper insertAll expects.
 */
export function parseRows(rows) {
  let list = rows;
  if (typeof list === "string") {
    try {
      list = JSON.parse(list);
    } catch {
      throw new ConfigurationError("`Rows` must be an array of JSON objects, e.g. `[\"{\\\"name\\\": \\\"Jane\\\"}\"]`.");
    }
  }
  if (!Array.isArray(list) || list.length === 0) {
    throw new ConfigurationError("`Rows` must contain at least one row.");
  }
  return list.map((row, index) => {
    let parsed = row;
    if (typeof parsed === "string") {
      try {
        parsed = JSON.parse(parsed);
      } catch {
        throw new ConfigurationError(`Row ${index + 1} is not valid JSON.`);
      }
    }
    if (!isPlainObject(parsed)) {
      throw new ConfigurationError(`Row ${index + 1} must be a JSON object of column names to values, e.g. \`{"name": "Jane", "age": 30}\`.`);
    }
    return {
      json: parsed,
    };
  });
}
