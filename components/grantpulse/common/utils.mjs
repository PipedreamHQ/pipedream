import { MAX_SEEN_IDS } from "./constants.mjs";

export function cleanApiKey(value) {
  return String(value || "").trim();
}

export function buildAuthHeaders(apiKey) {
  const key = cleanApiKey(apiKey);
  if (!key) {
    throw new Error("GrantPulse API key is required");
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

export function buildSearchParams({
  q,
  category,
  eligibility,
  agency,
  closingWithinDays,
  minCeiling,
  sort,
  limit,
  offset,
} = {}) {
  return compactParams({
    q: String(q || "").trim(),
    category: normalizeChoice(category, ""),
    eligibility: normalizeChoice(eligibility, ""),
    agency: String(agency || "").trim(),
    closing_within_days: closingWithinDays,
    min_ceiling: minCeiling,
    sort: sort || "close_date",
    limit,
    offset,
  });
}

export function buildCsvParams({
  q,
  category,
  eligibility,
  agency,
  closingWithinDays,
  limit,
} = {}) {
  return compactParams({
    q: String(q || "").trim(),
    category: normalizeChoice(category, ""),
    eligibility: normalizeChoice(eligibility, ""),
    agency: String(agency || "").trim(),
    closing_within_days: closingWithinDays,
    limit,
  });
}

export function buildExportParams({
  q,
  category,
  eligibility,
  agency,
} = {}) {
  return compactParams({
    q: String(q || "").trim(),
    category: normalizeChoice(category, ""),
    eligibility: normalizeChoice(eligibility, ""),
    agency: String(agency || "").trim(),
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

export function parseGrantCsv(text) {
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
    "award_ceiling_usd",
    "award_floor_usd",
    "agency_historical_median_usd",
  ]);
  return rows.slice(1)
    .map((cells) => {
      const grant = {};
      headers.forEach((header, index) => {
        const raw = String(cells[index] ?? "").trim();
        if (numericFields.has(header)) {
          grant[header] = raw
            ? Number(raw)
            : null;
        } else if (header === "eligibility_tags") {
          grant[header] = raw
            ? raw.split(";")
              .map((part) => part.trim())
              .filter(Boolean)
            : [];
        } else {
          grant[header] = raw;
        }
      });
      return grant;
    });
}

export function grantEventId(row) {
  const raw = String(
    row?.id
      || row?.opportunity_id
      || row?.opp_number
      || row?.title
      || "grant",
  );
  return raw.slice(0, 64);
}

export function timestampOrNow(value) {
  if (!value) {
    return Date.now();
  }
  const raw = String(value).trim();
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
    return "amount not listed";
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return "amount not listed";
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

export function summarizeGrant(row) {
  const title = row?.title || row?.opportunity_number || "Federal grant";
  const agency = row?.agency_name || "Unknown agency";
  const close = row?.close_date
    ? `closes ${row.close_date}`
    : "rolling deadline";
  return `${title} (${agency}, ${close})`;
}

export function parseSeenIds(raw) {
  if (Array.isArray(raw)) {
    return raw;
  }
  if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

// The saved last page may overlap the prefix if grants change rank during setup.
export function coversGrantSetup(baseline, tailIds, setupTotal) {
  if (setupTotal === undefined || baseline.size + tailIds.length < setupTotal) {
    return false;
  }
  const outsidePrefix = new Set(tailIds.filter((id) => !baseline.has(id)));
  return baseline.size + outsidePrefix.size >= setupTotal;
}

// Start at the edge of the sample. If its last ID is absent, also check
// the previous page for a left shift, then continue forward as needed.
// Keep one page of lookahead and at most the possible missing IDs.
export function extendGrantTail(repair, {
  ids, total, tailIds, baseline, displaced, endIds,
}) {
  const anchor = tailIds.at(-1);
  const hasAnchor = ids.includes(anchor);
  if (repair.initial && !hasAnchor) {
    return {
      candidates: endIds,
      next: {
        offset: repair.offset - tailIds.length,
        ahead: ids,
        limit: repair.limit,
      },
    };
  }
  // Only join the buffered page after locating the anchor. It can move
  // again between reads, in which case resume from this page's end.
  const page = repair.ahead && hasAnchor
    ? ids.concat(repair.ahead)
    : ids;
  const last = page.findLastIndex((id) => tailIds.includes(id));
  const candidates = last < 0
    ? new Set(endIds)
    : new Set();
  for (const id of page.slice(last + 1)) {
    if (candidates.size === repair.limit) {
      break;
    }
    if (!baseline.has(id) && !displaced.has(id)) {
      candidates.add(id);
    }
  }
  const offset = repair.offset + page.length;
  const found = repair.found || hasAnchor;
  if (offset >= total || (found && candidates.size === repair.limit)) {
    return { candidates };
  }
  return {
    candidates,
    next: {
      offset,
      found,
      limit: repair.limit,
    },
  };
}

export function overlapsGrantTail(ids, index, tailIds, baseline, setupTotal, candidates) {
  const position = tailIds.indexOf(ids[index]);
  if (position < 0) {
    return false;
  }
  // Account for unresolved IDs on both sides before admitting anything
  // between previously observed tail IDs into history.
  const required = setupTotal - candidates;
  if (tailIds.length === 1 || coversGrantSetup(baseline, tailIds, required)) {
    return true;
  }
  // While a gap remains, a single grant may just have changed rank.
  return index > 0 && position > 0 && ids[index - 1] === tailIds[position - 1];
}

export function grantHistory(seenIds, pending, baseline) {
  const previous = seenIds.filter((id) => !pending.has(id));
  const current = Array.from(pending)
    .filter((id) => !baseline.has(id));
  return {
    seenIds: previous.concat(current)
      .slice(-MAX_SEEN_IDS),
    // Keep active matches beyond the recent cache for one more complete pass.
    activeIds: current.slice(0, -MAX_SEEN_IDS),
  };
}
