import {
  MAX_FIRST_RUN_EVENTS,
  MAX_POLL_PAGES,
  MAX_SEARCH_LIMIT,
} from "./constants.mjs";
import { fetchGrants } from "./http.mjs";
import {
  coversGrantSetup,
  extendGrantTail,
  grantEventId,
  grantHistory,
  grantRun,
  grantSetupBounds,
  joinGrantHistory,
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
  const {
    events, next,
  } = scan.initialized
    ? await scanLive(source, params, scan)
    : await scanSetup(source, params, scan);

  for (const row of events) {
    await source.$emit(row, {
      id: grantEventId(row),
      summary: `${summaryPrefix}: ${summarizeGrant(row)}`,
      ts: timestampOrNow(row.updated_at || row.open_date || row.close_date),
    });
  }
  await source._setScan(next);
}

async function scanLive(source, params, scan) {
  const {
    baselineIds, seenIds = [], activeIds = [],
  } = scan;
  const baseline = new Set(baselineIds);
  const known = new Set(seenIds.concat(activeIds));
  // Only joined pages count toward overlap. Keep observations separate
  // so a repeated reply during rewind cannot bridge a gap.
  const pending = new Set(scan.pendingIds);
  const observed = new Map(scan.observed);
  const events = [];
  function visit(id) {
    pending.add(id);
    const row = observed.get(id);
    if (row) {
      events.push(row);
    }
    observed.delete(id);
  }

  let {
    anchor, offset, rewinding,
  } = scan;
  if (!scan.pendingIds) {
    offset = 0;
  }
  for (let page = 0; page < MAX_POLL_PAGES; page++) {
    const {
      items, total,
    } = await fetchGrants(source, {
      ...params,
      offset,
    }, MAX_SEARCH_LIMIT, 1);
    const ids = items.map(grantEventId);
    for (const [index, id] of ids.entries()) {
      if (!pending.has(id) && !baseline.has(id)) {
        // Known IDs still count as active, but need no saved payload.
        observed.set(id, known.has(id)
          ? null
          : items[index]);
      }
    }

    const joined = !offset || !anchor || ids[0] === anchor || ids.some((id, index) =>
      pending.has(id) && (index === 0 || pending.has(ids[index - 1])));
    if (!joined) {
      // Allow forward progress under small shifts. If even the overlap
      // misses, restart at the head instead of buffering the whole list.
      const width = offset + ids.length >= total
        ? MAX_SEARCH_LIMIT
        : ids.length;
      offset = rewinding
        ? 0
        : Math.max(0, Math.min(total, offset) - Math.ceil(width / 3));
      rewinding = true;
      continue;
    }

    rewinding = false;
    ids.forEach(visit);
    offset += ids.length;
    if (offset >= total) {
      // Deliver even rows that left the list before we caught up.
      for (const id of observed.keys()) {
        visit(id);
      }
      return {
        events,
        next: {
          initialized: true,
          baselineIds,
          ...grantHistory(seenIds, pending, baseline),
          offset: 0,
        },
      };
    }
    anchor = ids.length > 1
      ? ids.at(-1)
      : undefined;
    if (anchor) {
      offset--;
    }
  }
  return {
    events,
    next: {
      initialized: true,
      baselineIds,
      seenIds,
      activeIds,
      pendingIds: Array.from(pending),
      observed: Array.from(observed),
      offset,
      anchor,
      rewinding,
    },
  };
}

async function scanSetup(source, params, scan) {
  let baseline = new Set(scan.baselineIds);
  const displaced = new Set(scan.displacedIds);
  const crossed = new Set(scan.crossedIds);
  const dateField = params.sort === "newest"
    ? "open_date"
    : "close_date";
  const observed = new Map(scan.observed);
  const seen = new Set(scan.seenIds);
  const events = [];
  const firstRun = !baseline.size;
  let tailIds = scan.tailIds ?? [];
  let tailGrowth = 0;
  // Only resume the date check if every saved prefix and sample ID was
  // verified before its payload was pruned. Older checkpoints lack bounds.
  let { setupBounds } = scan;
  const datedIds = new Set(setupBounds && [
    ...baseline,
    ...tailIds,
  ]);
  const endIds = new Set(scan.endIds);
  const neighbors = new Map();
  const predecessors = new Map();
  // Older checkpoints could have two incoming links to the same ID.
  for (const [left, right] of scan.neighbors ?? []) {
    if (!predecessors.has(right)) {
      neighbors.set(left, right);
      predecessors.set(right, left);
    }
  }
  const confirmed = new Set(scan.confirmedIds);
  const between = new Set(scan.betweenIds);
  let {
    offset,
    repair,
    successor,
    probe = 0,
    probeStart = displaced.size,
    lostAnchorAt,
    firstPageSize,
    anchor,
    anchorTitle,
    anchorDate,
    rewinding,
    setupTotal,
    anchorTotal = setupTotal,
  } = scan;
  // An older checkpoint may already have sampled across the prefix.
  if (probe && tailIds.includes(anchor)) {
    tailIds = tailIds.slice(tailIds.indexOf(anchor));
  }
  let complete = !repair && coversGrantSetup(baseline, tailIds, setupTotal);

  // Older setup offsets were exclusive. Resume from the last ID.
  if (offset && !scan.pendingIds) {
    anchor = scan.baselineIds.at(-1);
    offset--;
  }

  for (let page = 0; !complete && page < MAX_POLL_PAGES; page++) {
    const {
      items,
      total,
    } = await fetchGrants(source, {
      ...params,
      offset: repair?.offset ?? offset + probe,
    }, MAX_SEARCH_LIMIT, 1);
    const ids = items.map(grantEventId);

    // A short setup can still span polls after a shift. Only the first
    // response establishes the count, never a resumed or legacy page.
    if (firstRun && !page && !offset) {
      setupTotal = total;
      firstPageSize = items.length;
      setupBounds = grantSetupBounds(items, params.closingWithinDays);
      ids.forEach((id) => datedIds.add(id));
    }

    // A reply can contain arrivals before the anchor or beyond the tail
    // join. Keep their payloads separate from evidence of setup coverage.
    let left;
    for (const [index, id] of ids.entries()) {
      if (!baseline.has(id) && !seen.has(id)) {
        observed.set(id, items[index]);
      }
      // A split in the sample can be visible beyond the prefix join.
      const position = tailIds.indexOf(id);
      if (position >= 0) {
        if (left !== undefined && ids[left] === tailIds[position - 1]) {
          for (let i = left + 1; i < index; i++) {
            confirmed.add(ids[i]);
          }
        }
        left = index;
      }
    }

    // A wider prefix response can already reach the sampled interval.
    // Use it as the first repair page instead of crossing the same IDs twice.
    if (tailGrowth && ids.some((id) => tailIds.includes(id))) {
      repair = {
        offset,
        limit: tailGrowth,
        anchor: tailIds.at(-1),
      };
      tailGrowth = 0;
    }
    if (repair) {
      repair = extendGrantTail(repair, {
        ids,
        total,
        tailIds,
        endIds,
        neighbors,
        predecessors,
      });
      if (!repair && endIds.has(anchor)) {
        // Even the end of the sample is inside the first page's range.
        tailIds = [
          anchor,
        ];
      }
      continue;
    }

    if (tailGrowth) {
      // If the prefix stayed put, overlap the sample's last ID to check
      // for appends. Otherwise start immediately beyond the sample.
      const shifted = ids[0] !== anchor;
      repair = {
        offset: shifted
          ? setupTotal
          : setupTotal - 1,
        total: shifted
          ? setupTotal + tailGrowth
          : undefined,
        initial: true,
        anchor: tailIds.at(-1),
        limit: tailGrowth,
      };
      tailGrowth = 0;
    }

    // Single-row pages normally advance without overlap. Recheck the
    // preceding ID on growth before accepting this row into history.
    if (offset && !anchor && total > anchorTotal) {
      anchor = Array.from(baseline).at(-1);
      offset--;
      continue;
    }

    // Check the join even when total is unchanged. Expirations can move an
    // unvisited grant behind the offset while another grant replaces it.
    let boundary = 0;
    if (offset && anchor && (probe || ids[0] !== anchor)) {
      const position = ids.indexOf(anchor);
      // A surviving prefix ID still bounds the interval even if it is
      // isolated by arrivals. A title or date edit can move the anchor itself.
      const prefix = ids.findLastIndex((id) => id !== anchor && baseline.has(id));
      const edited = position >= 0 && (
        (anchorTitle !== undefined && anchorTitle !== items[position].title)
        || (anchorDate !== undefined && anchorDate !== items[position][dateField])
      );
      const shift = probe + ids.length;
      const growth = total - (anchorTotal ?? total);
      // Only bound the search when the anchor is absent, allowing for
      // the entire saved tail expiring. A rewind never starts a second probe.
      const sampleBeforeAnchor = endIds.size > 0 && shift <= growth;
      const canJoin = position >= 0
        ? !edited || (!probe && setupTotal !== undefined)
        : !rewinding && shift <= growth + tailIds.length && offset + shift < total
          && (sampleBeforeAnchor || !ids.some((id) => tailIds.includes(id)));
      if (canJoin) {
        boundary = position < 0
          ? ids.length
          : position;
        if (!probe) {
          probeStart = displaced.size;
        }
        for (let index = 0; index < boundary; index++) {
          const id = ids[index];
          // Older repairs omitted known IDs from the extension. Crossing
          // the sample before the prefix anchor proves the same overlap.
          if (!edited && endIds.size && id === tailIds.at(-1)) {
            tailIds = [
              anchor,
            ];
          }
          endIds.delete(id);
          if (!baseline.has(id) && !tailIds.includes(id)) {
            displaced.add(id);
            if (edited && index > prefix) {
              crossed.add(id);
            }
          }
        }
        if (position < 0) {
          // Keep the latest fallback across pages without committing
          // anything after it until the search for the anchor finishes.
          if (prefix >= 0) {
            offset += probe + prefix;
            probe = ids.length - prefix;
          } else {
            probe = shift;
          }
          continue;
        }
        // An unchanged anchor closes this probe only. Older uncertain
        // displacements may still be originals in a different interval.
        if (!edited && growth > 0) {
          Array.from(displaced).slice(probeStart).forEach((id) => confirmed.add(id));
        }
      } else if (prefix >= 0) {
        if (position < 0) {
          lostAnchorAt ??= baseline.size;
        }
        boundary = prefix;
        // A familiar ID can itself have moved past unread originals.
        // As with the expected anchor, keep the skipped range for exact
        // gap recovery. This fallback alone cannot confirm an arrival.
        for (const id of ids.slice(0, boundary)) {
          if (!baseline.has(id) && !tailIds.includes(id) && !endIds.has(id)) {
            displaced.add(id);
          }
        }
      } else {
        // Retry from the last fallback, then rewind a quarter page at a time.
        if (!probe) {
          const rewind = Math.ceil((items.length || MAX_SEARCH_LIMIT) / 4);
          offset = Math.max(0, Math.min(total, offset) - rewind);
        }
        probe = 0;
        rewinding = true;
        continue;
      }
      offset += probe;
      probe = 0;
    }

    rewinding = false;
    let remaining;
    for (let index = boundary; index < ids.length; index++) {
      const id = ids[index];
      const candidates = displaced.size + endIds.size;
      const overlap = overlapsGrantTail(ids, index, tailIds, baseline, setupTotal, candidates);
      // Two IDs returned together during a repair can now be pages
      // apart. Keep intervening arrivals in observed for live delivery.
      if (successor && id !== successor) {
        // A withdrawal can remove several consecutive neighbors. Rejoin
        // only at a survivor of this run, even across a checkpoint.
        remaining ??= grantRun(neighbors, successor);
        if (remaining.has(id)) {
          while (successor !== id) {
            baseline.add(successor);
            successor = neighbors.get(successor);
          }
        } else if (!overlap) {
          if (!baseline.has(id)) {
            between.add(id);
          }
          continue;
        }
      }
      if (id === successor && between.size) {
        between.forEach((candidate) => confirmed.add(candidate));
        between.clear();
      }
      if (overlap) {
        complete = true;
        break;
      }
      remaining = undefined;
      successor = neighbors.get(id);
      displaced.delete(id);
      crossed.delete(id);
      endIds.delete(id);
      if (!baseline.has(id)) {
        baseline.add(id);
        if (firstRun && events.length < MAX_FIRST_RUN_EVENTS) {
          events.push(items[index]);
        }
      }
    }

    offset += items.length;
    if (complete || offset >= total) {
      complete = true;
      break;
    }

    // Save the last page of a multi-poll setup. Grants appended beyond it
    // can then be delivered on the next pass, even with identical dates.
    if (firstRun && !page && total > (items.length - 1) * MAX_POLL_PAGES + 1) {
      const start = total - items.length;
      const tail = await fetchGrants(source, {
        ...params,
        offset: start,
      }, MAX_SEARCH_LIMIT, 1);
      page++;
      tailIds = tail.items.map(grantEventId);
      const end = start + tailIds.length;
      if (setupBounds || tail.total > total) {
        tail.items.forEach((row, index) => observed.set(tailIds[index], row));
      }
      if (tail.total > total) {
        // The sample itself can straddle the original prefix boundary.
        const join = tailIds.indexOf(ids.at(-1));
        if (join >= 0) {
          tailIds = tailIds.slice(join);
        }
      }
      if (end === total) {
        tailGrowth = tail.total - end;
      } else if (end < tail.total) {
        // A change in page width left a partial suffix.
        repair = {
          offset: end,
          total: tail.total,
          anchor: tailIds.at(-1),
          limit: tail.total - end,
        };
      }
    }
    // A withdrawal changes offsets and totals, but cannot undo coverage
    // of the original set by the distinct prefix and sampled tail IDs.
    if (!repair && coversGrantSetup(baseline, tailIds, setupTotal)) {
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
    anchorTotal = total;
    anchorTitle = items.at(-1)?.title;
    anchorDate = items.at(-1)?.[dateField];
  }

  // A later update can be either an edit or an arrival. Classify the
  // remainder only if earlier writes account for the entire initial set.
  if (setupBounds) {
    for (const [id, row] of observed) {
      if (Date.parse(row.updated_at) < setupBounds.updatedBefore
        && (setupBounds.closeThrough === undefined || Date.parse(row.close_date) <= setupBounds.closeThrough)) {
        datedIds.add(id);
      }
    }
  }
  const datedHistory = setupBounds && datedIds.size === setupTotal;
  let overflow = false;
  if (datedHistory) {
    complete = true;
    baseline = datedIds;
  } else if (complete) {
    const history = joinGrantHistory(baseline, {
      setupTotal,
      firstPageSize: firstPageSize ?? MAX_FIRST_RUN_EVENTS,
      lostAnchorAt,
      tailIds,
      endIds,
      predecessors,
      confirmed,
      displaced,
    });
    baseline = history.ids;
    overflow = history.overflow;
    // A withdrawn endpoint can lack a surviving neighbor on one side.
    // Prefer the observed run, then check for originals crossed by an
    // edited anchor. Only restore IDs that fill the exact shortfall.
    const gap = setupTotal - baseline.size;
    if (gap > 0) {
      const missing = new Set([
        ...neighbors.keys(),
        ...neighbors.values(),
      ].filter((id) => !baseline.has(id) && !displaced.has(id) && !confirmed.has(id)));
      const originals = [
        missing,
        new Set(Array.from(displaced).filter((id) => !confirmed.has(id))),
        crossed,
      ].find((ids) => ids.size === gap);
      originals?.forEach((id) => baseline.add(id));
    }
  }

  // Only prune after reconciliation. While setup is open, keep unresolved
  // payloads across polls without counting them as visited or emitted.
  if (!repair && !datedHistory) {
    tailIds.forEach((id) => observed.delete(id));
  }
  // An overfull interval or a shortfall leaves possible originals for
  // live rediscovery. Neither invalidates an independently closed interval.
  const unresolved = overflow || baseline.size !== setupTotal;
  for (const id of observed.keys()) {
    if (baseline.has(id) || (complete && unresolved && (setupTotal === undefined || !confirmed.has(id)))) {
      observed.delete(id);
    }
  }
  if (complete) {
    return {
      events,
      next: {
        initialized: true,
        baselineIds: Array.from(baseline),
        seenIds: scan.seenIds ?? [],
        activeIds: [],
        observed: Array.from(observed),
        offset: 0,
      },
    };
  }
  if (setupBounds && ![
    ...baseline,
    ...tailIds,
  ].every((id) => datedIds.has(id))) {
    setupBounds = undefined;
  }
  return {
    events,
    next: {
      initialized: false,
      baselineIds: Array.from(baseline),
      seenIds: scan.seenIds ?? [],
      pendingIds: [],
      observed: Array.from(observed),
      tailIds,
      repair,
      successor,
      neighbors: Array.from(neighbors),
      endIds: Array.from(endIds),
      setupTotal,
      setupBounds,
      anchorTotal,
      probe,
      probeStart,
      lostAnchorAt,
      firstPageSize,
      confirmedIds: Array.from(confirmed),
      betweenIds: Array.from(between),
      displacedIds: Array.from(displaced),
      crossedIds: Array.from(crossed),
      offset,
      anchor,
      anchorTitle,
      anchorDate,
      rewinding,
    },
  };
}
