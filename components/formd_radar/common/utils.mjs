export function cleanApiKey(value) {
  return String(value || "").trim();
}

export function buildAuthHeaders(apiKey) {
  const key = cleanApiKey(apiKey);
  if (!key) {
    throw new Error("FormD Radar API key is required");
  }
  return {
    "X-API-Key": key,
  };
}

export function normalizeChoice(value, fallback = "all") {
  const normalized = String(value || "").trim();
  if (!normalized || normalized.toLowerCase() === "all") {
    return fallback;
  }
  return normalized;
}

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

export function buildPreviewParams({
  industry,
  state,
  minAmount,
  search,
  sort,
  limit,
} = {}) {
  return compactParams({
    industry: normalizeChoice(industry),
    state: normalizeChoice(state),
    min_amount: minAmount,
    search: String(search || "").trim(),
    sort: sort || "largest_7d",
    limit,
  });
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
  const numericFields = new Set([
    "total_offering_amount_usd",
    "total_amount_sold_usd",
  ]);
  return rows.slice(1)
    .map((cells) => {
      const filing = {};
      headers.forEach((header, index) => {
        const raw = String(cells[index] ?? "").trim();
        if (numericFields.has(header)) {
          if (raw) {
            filing[header] = Number(raw);
          } else {
            filing[header] = null;
          }
        } else if (header === "exemptions") {
          filing[header] = raw
            ? raw.split(";")
              .map((part) => part.trim())
              .filter(Boolean)
            : [];
        } else {
          filing[header] = raw;
        }
      });
      return filing;
    });
}

export function filingEventId(row) {
  const raw = String(
    row?.accession_number
      || row?.sec_url
      || `${row?.company_name || "filing"}-${row?.state || ""}-${row?.filed_date || ""}`,
  );
  return raw.slice(0, 64);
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

export function formatUsd(value) {
  if (value === null || value === undefined || value === "") {
    return "amount undisclosed";
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return "amount undisclosed";
  }
  const abs = Math.abs(num);
  if (abs >= 1e9) {
    return `$${(num / 1e9).toFixed(2)}B`;
  }
  if (abs >= 1e6) {
    return `$${(num / 1e6).toFixed(1)}M`;
  }
  if (abs >= 1e3) {
    return `$${(num / 1e3).toFixed(0)}K`;
  }
  return `$${num.toFixed(0)}`;
}
