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

const DAY_MS = 86400000;

function writeTime(row) {
  // An unzoned time would be interpreted in the polling client's timezone.
  return /(?:Z|[+-]\d{2}:\d{2})$/.test(row.updated_at)
    ? Date.parse(row.updated_at)
    : NaN;
}

function deadline(row) {
  // GrantStore computes days_until_close from the first ten characters.
  if (typeof row.close_date !== "string") {
    return;
  }
  const day = row.close_date.slice(0, 10);
  const time = Date.parse(day);
  if (Number.isFinite(time) && new Date(time).toISOString()
    .startsWith(day + "T")) {
    return time;
  }
}

function serverDay(items, closingWithinDays) {
  let day;
  for (const row of items) {
    const days = row.days_until_close;
    const close = deadline(row);
    if (close === undefined || !Number.isSafeInteger(days) || days < 0
      || (closingWithinDays && days > closingWithinDays)) {
      continue;
    }
    const candidate = new Date(close - days * DAY_MS).getTime();
    if (!Number.isFinite(candidate)) {
      continue;
    }
    if (day !== undefined && day !== candidate) {
      // A reply spanning midnight does not establish a single cutoff.
      return;
    }
    day = candidate;
  }
  return day;
}

// GrantStore stamps both inserts and edits. The latest first-page write
// and the earliest possible start of the server day (UTC+14) independently
// bound the first search. Neither search is ordered by write time.
export function grantSetupBounds(items, closingWithinDays) {
  const day = serverDay(items, closingWithinDays);
  const earliest = day === undefined
    ? -Infinity
    : day - 14 * 3600000;
  const writes = items.map(writeTime)
    .filter(Number.isFinite);
  const updatedBefore = Math.max(earliest, ...writes);
  if (!Number.isFinite(updatedBefore) || (closingWithinDays && day === undefined)) {
    return;
  }
  return {
    updatedBefore,
    closeThrough: closingWithinDays
      ? day + closingWithinDays * DAY_MS
      : undefined,
  };
}

// A later write could be an edit. Only an earlier write can establish
// whether this deadline was inside or outside the initial window.
export function initialGrantMatch(row, bounds) {
  if (writeTime(row) < bounds.updatedBefore) {
    if (bounds.closeThrough === undefined) {
      return true;
    }
    const close = deadline(row);
    if (close !== undefined) {
      return close <= bounds.closeThrough;
    }
  }
}

// The saved last page may overlap the prefix if grants change rank during setup.
export function coversGrantSetup(baseline, tailIds, setupTotal) {
  if (setupTotal === undefined || baseline.size + tailIds.length < setupTotal) {
    return false;
  }
  const outsidePrefix = new Set(tailIds.filter((id) => !baseline.has(id)));
  return baseline.size + outsidePrefix.size >= setupTotal;
}

// Follow only the original links. Edits or duplicate IDs can form cycles.
export function grantRun(neighbors, start) {
  const run = new Set();
  for (let id = start; id && !run.has(id); id = neighbors.get(id)) {
    run.add(id);
  }
  return run;
}

// Verified IDs take precedence over either side of a broken join.
// Never admit more IDs than the first response counted.
export function joinGrantHistory(prefix, {
  setupTotal, firstPageSize, lostAnchorAt, tailIds, endIds, predecessors,
  confirmed, displaced, verified,
}) {
  const suffix = new Set(tailIds);
  let broken = lostAnchorAt !== undefined;
  for (const id of grantRun(predecessors, predecessors.get(tailIds[0]))) {
    if (displaced.has(id) || confirmed.has(id)) {
      break;
    }
    suffix.add(id);
    broken ||= !prefix.has(id);
  }

  // With both boundaries intact the extension can include appends.
  // Use only the distinct shortfall left after joining the two sides.
  if (broken) {
    endIds.forEach((id) => suffix.add(id));
  }
  const ids = new Set(verified);
  prefix.forEach((id) => ids.add(id));
  suffix.forEach((id) => ids.add(id));
  const overflow = ids.size > setupTotal;
  if (overflow) {
    // Count from the surviving side. If the prefix anchor vanished,
    // keep the prefix already read and work backwards from the suffix.
    const middle = Array.from(prefix);
    const fixed = middle.splice(0, lostAnchorAt ?? firstPageSize);
    if (lostAnchorAt !== undefined) {
      middle.reverse();
    }
    ids.clear();
    for (const id of [
      ...verified,
      ...fixed,
      ...suffix,
      ...middle,
    ]) {
      if (ids.size >= setupTotal) {
        break;
      }
      ids.add(id);
    }
  }
  for (const id of endIds) {
    if (ids.size >= setupTotal) {
      break;
    }
    ids.add(id);
  }
  return {
    ids,
    overflow,
  };
}

// Extend one contiguous interval. A growing list can push the previous
// page's last ID several pages ahead, even after a successful checkpoint.
export function extendGrantTail(repair, {
  ids, total, tailIds, endIds, neighbors, predecessors,
}) {
  const {
    offset, limit,
  } = repair;
  const anchor = repair.anchor ?? Array.from(endIds).at(-1) ?? tailIds.at(-1);
  const position = ids.indexOf(anchor);
  const end = offset + ids.length;

  // A probe may reach back into the unread gap. Remember its original
  // neighbors so later insertions in that interval survive the prefix scan.
  const seeking = position < 0 && total !== repair.total;
  const before = seeking
    ? ids.slice()
    : ids.slice(0, position + 1);
  // A full rewind can end immediately before the page we just read.
  if (seeking && repair.following?.total === total && repair.following.offset === end) {
    before.push(repair.following.id);
  }
  for (let i = 1; i < before.length; i++) {
    const left = before[i - 1];
    const right = before[i];
    // Preserve the first adjacency in both directions. A later probe can
    // start inside an insertion and see only its right-hand neighbor.
    if (!neighbors.has(left) && !predecessors.has(right) && !endIds.has(left) && !tailIds.includes(left)) {
      neighbors.set(left, right);
      predecessors.set(right, left);
    }
  }

  // After a change, check the previous page once for a left shift,
  // then seek forward. Older checkpoints used initial/found flags.
  let extension = ids.slice(position + 1);
  if (seeking) {
    if (repair.total !== undefined || repair.initial || repair.found) {
      return {
        offset: Math.max(0, offset - tailIds.length),
        following: ids[0] && {
          offset,
          total,
          id: ids[0],
        },
        anchor,
        limit,
      };
    }
    // The anchor may be displaced by several pages. Only if the search
    // reaches the end without it can we use the last surviving overlap.
    const overlap = ids.findLastIndex((id) => endIds.has(id) || tailIds.includes(id));
    const suffix = overlap < 0
      ? repair.suffix?.concat(ids)
      : ids.slice(overlap + 1);
    if (end < total) {
      return {
        offset: end,
        anchor,
        limit,
        suffix: suffix?.slice(0, limit - endIds.size),
      };
    }
    extension = suffix ?? [];
  }

  for (const id of extension) {
    endIds.add(id);
    if (endIds.size >= limit) {
      return;
    }
  }
  if (end < total) {
    return {
      offset: end,
      anchor: ids.at(-1),
      total,
      limit,
    };
  }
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
