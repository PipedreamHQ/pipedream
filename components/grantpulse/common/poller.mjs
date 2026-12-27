import {
  MAX_FIRST_RUN_EVENTS,
  MAX_POLL_PAGES,
  MAX_SEARCH_LIMIT,
} from "./constants.mjs";
import { fetchGrants } from "./http.mjs";
import {
  coversGrantSetup,
  grantEventId,
  grantHistory,
  overlapsGrantTail,
  parseSeenIds,
  summarizeGrant,
  timestampOrNow,
} from "./utils.mjs";

export const POLL_METHODS = {
  _getScan() {
    // Older sources stored baseline and emitted IDs together.
    return this.db.get("scan") ?? {
      initialized: this.db.get("initialized") === true,
      baselineIds: parseSeenIds(this.db.get("seenIds")),
      offset: 0,
    };
  },
  _setScan(scan) {
    return this.db.set("scan", scan);
  },
};

export async function pollGrants(source, {
  params,
  summaryPrefix,
}) {
  const scan = source._getScan();
  const baseline = new Set(scan.baselineIds);
  const seenIds = scan.seenIds ?? [];
  const activeIds = scan.activeIds ?? [];
  const known = new Set(seenIds.concat(activeIds));
  const pending = new Set(scan.pendingIds);
  const displaced = new Set(scan.displacedIds);
  const visited = scan.initialized
    ? pending
    : baseline;
  const events = [];
  const firstRun = !scan.initialized && !baseline.size;
  let tailIds = scan.tailIds ?? [];
  let tailShortfall = 0;
  let {
    offset,
    probe = 0,
    anchor,
    setupTotal,
    anchorTotal = setupTotal,
  } = scan;
  let complete = false;

  // Older offsets were exclusive. Resume setup from its last ID or restart live scans.
  if (offset && !scan.pendingIds) {
    anchor = scan.baselineIds.at(-1);
    offset = scan.initialized
      ? 0
      : offset - 1;
  }

  for (let page = 0; page < MAX_POLL_PAGES; page++) {
    const {
      items,
      total,
    } = await fetchGrants(source, {
      ...params,
      offset: offset + probe,
    }, MAX_SEARCH_LIMIT, 1);
    const ids = items.map(grantEventId);

    // Single-row pages normally advance without overlap. Recheck the
    // preceding ID on growth before accepting this row into history.
    if (!scan.initialized && offset && !anchor && total > anchorTotal) {
      anchor = Array.from(baseline).at(-1);
      offset--;
      continue;
    }

    // Check the join even when total is unchanged. Expirations can move an
    // unvisited grant behind the offset while another grant replaces it.
    let boundary = 0;
    if (offset && anchor && (probe || ids[0] !== anchor)) {
      // Only additions in the observed prefix displace its last ID. Growth
      // also includes additions in the unread gap and the saved tail.
      const growth = total - (anchorTotal ?? total);
      const position = ids.indexOf(anchor);
      const beforeAnchor = position < 0
        ? ids.length
        : position;
      const shift = probe + beforeAnchor;
      if (!scan.initialized && items.length && shift <= growth) {
        boundary = beforeAnchor;
        for (const id of ids.slice(0, boundary)) {
          if (!baseline.has(id) && !tailIds.includes(id)) {
            displaced.add(id);
          }
        }
        // A burst can push the anchor beyond a page. Keep the original
        // offset until we find it or exhaust the possible displacement.
        if (position < 0) {
          probe = shift;
          continue;
        }
        offset += probe;
        probe = 0;
        // The tail sample can miss at most the prefix growth already
        // present at that request. Later prefix growth also shifts the
        // repair offset. Leave appends beyond the shifted end for live scans.
        const missed = Math.min(tailShortfall, shift);
        if (missed > 0 && page + 1 < MAX_POLL_PAGES) {
          const end = await fetchGrants(source, {
            ...params,
            offset: setupTotal + shift - missed,
          }, MAX_SEARCH_LIMIT, 1);
          page++;
          for (const id of end.items.slice(0, missed).map(grantEventId)) {
            if (!tailIds.includes(id)) {
              tailIds.push(id);
              displaced.delete(id);
            }
          }
        }
      } else if (probe) {
        // The anchor disappeared or moved farther than growth explains.
        // Reconcile from the original join without repeating the probe.
        probe = 0;
        anchorTotal = total;
        continue;
      } else {
        boundary = ids.findLastIndex((id, index) => visited.has(id)
          && (index === 0 || visited.has(ids[index - 1])));
      }
      if (boundary < 0) {
        // Back up a quarter page so repeated small shifts still allow progress.
        const rewind = Math.ceil((items.length || MAX_SEARCH_LIMIT) / 4);
        offset = Math.max(0, Math.min(total, offset) - rewind);
        continue;
      }
    }

    tailShortfall = 0;
    for (const [index, row] of items.entries()) {
      const id = ids[index];
      if (!scan.initialized) {
        // Leave arrivals before a relocated boundary for the first live pass.
        if (index < boundary) {
          continue;
        }
        if (overlapsGrantTail(ids, index, tailIds, baseline, setupTotal, displaced)) {
          complete = true;
          break;
        }
        displaced.delete(id);
      }
      if (visited.has(id)) {
        continue;
      }
      visited.add(id);
      if (scan.initialized) {
        if (baseline.has(id) || known.has(id)) {
          continue;
        }
      } else if (!firstRun || events.length >= MAX_FIRST_RUN_EVENTS) {
        continue;
      }
      events.push(row);
    }

    offset += items.length;
    if (complete || offset >= total) {
      complete = true;
      break;
    }

    // Save the last page of a multi-poll setup. Grants appended beyond it
    // can then be delivered on the next pass, even with identical dates.
    if (firstRun && !page && total > (items.length - 1) * MAX_POLL_PAGES + 1) {
      const tail = await fetchGrants(source, {
        ...params,
        offset: total - items.length,
      }, MAX_SEARCH_LIMIT, 1);
      page++;
      setupTotal = total;
      tailShortfall = tail.total - total;
      tailIds = tail.items.map(grantEventId);
    }
    // The prefix can meet the saved page exactly at the request cap.
    if (total === setupTotal && offset + tailIds.length === total
      && coversGrantSetup(baseline, tailIds, setupTotal)) {
      complete = true;
      break;
    }
    // A server returning a single row per page must still make progress.
    anchor = items.length > 1
      ? ids.at(-1)
      : undefined;
    if (anchor) {
      offset--;
    }
    if (!scan.initialized) {
      anchorTotal = total;
    }
  }

  for (const row of events) {
    await source.$emit(row, {
      id: grantEventId(row),
      summary: `${summaryPrefix}: ${summarizeGrant(row)}`,
      ts: timestampOrNow(row.updated_at || row.open_date || row.close_date),
    });
  }

  if (complete) {
    tailIds.forEach((id) => baseline.add(id));
    // A rank change can also push the anchor right. Restore the displaced
    // IDs only when they exactly fill the remaining gap in the original set.
    if (baseline.size + displaced.size === setupTotal) {
      displaced.forEach((id) => baseline.add(id));
    }
    await source._setScan({
      initialized: true,
      baselineIds: Array.from(baseline),
      ...grantHistory(seenIds, pending, baseline),
      offset: 0,
    });
    return;
  }
  await source._setScan({
    initialized: scan.initialized,
    baselineIds: Array.from(baseline),
    seenIds,
    activeIds,
    pendingIds: Array.from(pending),
    tailIds,
    setupTotal,
    anchorTotal,
    probe,
    displacedIds: Array.from(displaced),
    offset,
    anchor,
  });
}
