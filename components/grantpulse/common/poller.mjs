import {
  MAX_FIRST_RUN_EVENTS,
  MAX_POLL_ROWS,
  MAX_SEARCH_LIMIT,
  MAX_SEEN_IDS,
} from "./constants.mjs";
import { fetchGrants } from "./http.mjs";
import {
  grantEventId,
  loadSeenIds,
  summarizeGrant,
  timestampOrNow,
} from "./utils.mjs";

const MAX_POLL_PAGES = Math.ceil(MAX_POLL_ROWS / MAX_SEARCH_LIMIT);

function loadScan(db) {
  // Older sources stored baseline and emitted IDs together. Keep those IDs suppressed.
  return db.get("scan") ?? {
    initialized: db.get("initialized") === true,
    baselineIds: loadSeenIds(db),
    seenIds: [],
    offset: 0,
  };
}

export async function pollGrants(source, {
  params,
  summaryPrefix,
}) {
  const {
    initialized,
    baselineIds,
    seenIds,
    offset,
  } = loadScan(source.db);
  const baseline = new Set(baselineIds);
  const seen = new Set(seenIds);
  const {
    items,
    total,
  } = await fetchGrants(source, {
    ...params,
    offset,
  }, MAX_POLL_ROWS, MAX_POLL_PAGES);

  let emitted = 0;
  for (const row of items) {
    const id = grantEventId(row);
    if (baseline.has(id)) {
      continue;
    }
    if (!initialized) {
      baseline.add(id);
      if (offset || emitted >= MAX_FIRST_RUN_EVENTS) {
        continue;
      }
    } else {
      // Refresh each match so IDs still in the feed survive cache rotation.
      const known = seen.delete(id);
      seen.add(id);
      if (known) {
        continue;
      }
    }
    source.$emit(row, {
      id,
      summary: `${summaryPrefix}: ${summarizeGrant(row)}`,
      ts: timestampOrNow(row.updated_at || row.open_date || row.close_date),
    });
    emitted++;
  }

  // Count rows, including duplicate IDs. Prune only after visiting the entire feed.
  const nextOffset = offset + items.length;
  const complete = nextOffset >= total;
  const recent = Array.from(seen);
  source.db.set("scan", {
    initialized: initialized || complete,
    baselineIds: Array.from(baseline),
    seenIds: complete
      ? recent.slice(-Math.max(MAX_SEEN_IDS, nextOffset))
      : recent,
    offset: complete
      ? 0
      : nextOffset,
  });

  return {
    emitted,
    scanned: items.length,
  };
}
