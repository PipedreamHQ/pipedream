import {
  MAX_FIRST_RUN_EVENTS,
  MAX_POLL_ROWS,
} from "./constants.mjs";
import { fetchGrants } from "./http.mjs";
import {
  grantEventId,
  loadSeenIds,
  saveSeenIds,
  summarizeGrant,
  timestampOrNow,
} from "./utils.mjs";

export async function pollGrants(source, {
  params,
  summaryPrefix,
}) {
  const firstRun = source.db.get("initialized") !== true;
  const seen = new Set(loadSeenIds(source.db));
  // shortcut: scans up to 1000 matching rows per poll; raise MAX_POLL_ROWS
  // if the catalog or closing window grows past it
  const { items } = await fetchGrants(source, params, MAX_POLL_ROWS);
  const unseen = items.filter((row) => !seen.has(grantEventId(row)));
  const toEmit = firstRun
    ? unseen.slice(0, MAX_FIRST_RUN_EVENTS)
    : unseen;

  for (const row of toEmit) {
    source.$emit(row, {
      id: grantEventId(row),
      summary: `${summaryPrefix}: ${summarizeGrant(row)}`,
      ts: timestampOrNow(row.updated_at || row.open_date || row.close_date),
    });
  }

  if (firstRun) {
    // Record the current catalog as the baseline so older grants do not replay on later polls.
    for (const row of items) {
      seen.add(grantEventId(row));
    }
    source.db.set("initialized", true);
  } else {
    for (const row of toEmit) {
      seen.add(grantEventId(row));
    }
  }
  saveSeenIds(source.db, Array.from(seen));

  return {
    emitted: toEmit.length,
    scanned: items.length,
  };
}
