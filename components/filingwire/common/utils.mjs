import { createHash } from "node:crypto";
import {
  FILING_KIND_OPTIONS,
  STATE_OPTIONS,
} from "./constants.mjs";

export function compactParams(params = {}) {
  const result = {};
  Object.entries(params).forEach(([
    key,
    value,
  ]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }
    result[key] = value;
  });
  return result;
}

export function normalizeState(value) {
  const normalized = String(value || "").trim()
    .toUpperCase();
  return normalized || "ALL";
}

export function buildSampleParams({
  state,
  naics,
  filingKind,
  county,
} = {}) {
  return compactParams({
    state: normalizeState(state),
    naics: String(naics || "").trim(),
    filing_kind: filingKind && filingKind !== "all"
      ? filingKind
      : undefined,
    county: String(county || "").trim(),
  });
}

export function buildFilingsParams({
  state,
  naics,
  filingKind,
  since,
  limit,
} = {}) {
  const normalized = normalizeState(state);
  return compactParams({
    state: normalized === "ALL"
      ? undefined
      : normalized,
    naics: String(naics || "").trim(),
    filing_kind: filingKind && filingKind !== "all"
      ? filingKind
      : undefined,
    since: String(since || "").trim(),
    limit,
  });
}

export function splitFilingFilters(filters) {
  if (filters.state === "ALL") {
    return STATE_OPTIONS.filter(({ value }) => value !== "ALL")
      .map(({ value }) => ({
        ...filters,
        state: value,
      }));
  }
  if (filters.filingKind === "all") {
    return FILING_KIND_OPTIONS.filter(({ value }) => value !== "all")
      .map(({ value }) => ({
        ...filters,
        filingKind: value,
      }));
  }
  // Prefix matching can recover tagged rows, but cannot select a missing
  // code or a code equal to the parent prefix without its descendants.
  if (/^\d{0,5}$/.test(filters.naics)) {
    return Array.from({ length: 10 }, (_, digit) => ({
      ...filters,
      naics: filters.naics + digit,
    }));
  }
  return [];
}

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  const input = String(text || "");

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === "\"") {
        if (input[i + 1] === "\"") {
          field += "\"";
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === "\"") {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => cell !== ""));
}

export function parseFilingCsv(text) {
  const lines = String(text || "")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim() && !line.trimStart()
      .startsWith("#"));
  if (!lines.length) {
    return [];
  }
  const rows = parseCsv(lines.join("\n"));
  if (rows.length < 2) {
    return [];
  }
  const headers = rows[0].map((header) => header.trim());
  return rows.slice(1)
    .map((cells) => {
      const filing = {};
      headers.forEach((header, index) => {
        filing[header] = String(cells[index] ?? "").trim();
      });
      return filing;
    });
}

export function previousFilingDay(date) {
  const day = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(day.getTime())) {
    return;
  }
  day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}

function hashIdentity(parts) {
  return createHash("sha256").update(JSON.stringify(parts))
    .digest("base64url");
}

// The sample CSV omits source_id. Distinguish registries by dataset and
// hash the full identity before applying Pipedream's 64-character limit.
export function filingEventId(row = {}) {
  return hashIdentity([
    row.source_id || row.source_dataset,
    row.state,
    row.filing_kind,
    row.entity_id || [
      row.entity_name,
      row.filing_date,
    ],
  ]);
}

// Preserve existing Agency IDs for the registry's unique key.
export function agencyFilingId(row) {
  return row.source_id && row.entity_id
    ? hashIdentity([
      row.source_id,
      row.entity_id,
    ])
    : filingEventId(row);
}

export function formatFilingKind(kind) {
  const labels = {
    sales_tax_permit: "Sales Tax Permit",
    sos_entity: "SOS Entity",
    business_license: "Business License",
  };
  return labels[kind] || String(kind || "Filing");
}

export function summarizeFiling(row = {}) {
  const name = row.entity_name || row.entity_id || "Unknown entity";
  const kind = formatFilingKind(row.filing_kind);
  const place = [
    row.city,
    row.state,
  ].filter(Boolean)
    .join(", ");
  return place
    ? `New Filing: ${name} (${kind}) in ${place}`
    : `New Filing: ${name} (${kind})`;
}

export function timestampOrNow(dateValue) {
  if (!dateValue) {
    return Date.now();
  }
  const raw = String(dateValue).trim();
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? `${raw}T00:00:00Z`
    : raw;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed)
    ? Date.now()
    : parsed;
}
