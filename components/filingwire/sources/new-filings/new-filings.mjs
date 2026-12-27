import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import filingwire from "../../filingwire.app.mjs";
import {
  DEFAULT_POLL_LIMIT,
  MAX_FIRST_RUN_EVENTS,
  MAX_KIND_REQUESTS,
  MAX_LIMIT,
  MAX_POLL_REQUESTS,
  MAX_RECENT_IDS,
  MAX_STATE_REQUESTS,
} from "../../common/constants.mjs";
import {
  agencyFilingId,
  normalizeState,
  previousFilingDay,
  splitFilingFilters,
  summarizeFiling,
  timestampOrNow,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "filingwire-new-filings",
  name: "New Filings",
  description: "Emit new public-record US business filings from the FilingWire Agency REST API, filtered by state, NAICS code, filing kind and since date. Requires an Agency API key. Polls every 15 minutes by default. Busy feeds can take multiple polls, and a full 500-row state and kind result can hide filings. [See the documentation](https://filings.listingrail.com/docs)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    filingwire,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    state: {
      propDefinition: [
        filingwire,
        "state",
      ],
    },
    naics: {
      propDefinition: [
        filingwire,
        "naics",
      ],
    },
    filingKind: {
      propDefinition: [
        filingwire,
        "filingKind",
      ],
    },
    since: {
      propDefinition: [
        filingwire,
        "since",
      ],
    },
    pollLimit: {
      propDefinition: [
        filingwire,
        "pollLimit",
      ],
    },
  },
  methods: {
    _getCheckpoint() {
      return this.db.get("checkpoint");
    },
    _setCheckpoint(checkpoint) {
      return this.db.set("checkpoint", checkpoint);
    },
    async _fetchFilings(limit, filters = {}) {
      const {
        count, filings,
      } = await this.filingwire.searchFilings({
        $: this,
        state: this.state,
        naics: this.naics,
        filingKind: this.filingKind,
        since: this.since,
        limit,
        ...filters,
      });
      if (!Array.isArray(filings) || (count !== undefined && count !== filings.length)) {
        throw new Error("Invalid FilingWire filings array");
      }
      return filings;
    },
    async _catchUp(rows, scan, remaining) {
      // Work breadth first so one busy state cannot starve the others.
      while (remaining > 0 && scan.pending.length) {
        const filters = scan.pending.shift();
        const filings = await this._fetchFilings(MAX_LIMIT, {
          ...filters,
          since: scan.since,
        });
        remaining--;
        rows.push(...filings);
        if (filings.length === MAX_LIMIT) {
          this._split(scan, filters);
        }
      }
    },
    _split(scan, filters) {
      if (filters.state !== "ALL" && filters.filingKind !== "all") {
        // Count is the response length, not a total. Even successful NAICS
        // probes cannot prove that the entire state/kind window was read.
        scan.incomplete = true;
      }
      scan.pending.push(...splitFilingFilters(filters));
    },
    async _emitFilings({
      rows, mainCount, checkpoint, scan, limit,
    }) {
      // Unsent setup IDs cannot rely on platform deduplication after eviction.
      const initialIds = new Set(checkpoint?.initialIds);
      const seen = new Set(checkpoint?.ids);
      const ids = new Set();
      const previewLimit = Math.min(limit, MAX_FIRST_RUN_EVENTS);
      for (const [index, row] of rows.entries()) {
        const id = agencyFilingId(row);
        if (ids.has(id) || initialIds.has(id)) {
          continue;
        }
        if (seen.has(id)) {
          ids.add(id);
          continue;
        }
        // Keep listening to the main feed during a multi-poll setup.
        const deferredHistory = scan.initial && index >= mainCount && !(row.filing_date > scan.latest);
        if ((!checkpoint && ids.size >= previewLimit) || deferredHistory) {
          initialIds.add(id);
          continue;
        }
        await this.$emit(row, {
          id,
          summary: summarizeFiling(row),
          ts: timestampOrNow(row.filing_date),
        });
        ids.add(id);
      }
      for (const id of seen) {
        ids.add(id);
      }
      return {
        initialIds: Array.from(initialIds),
        ids: Array.from(ids).slice(0, MAX_RECENT_IDS),
      };
    },
  },
  async run() {
    const checkpoint = this._getCheckpoint();
    const filters = {
      state: normalizeState(this.state),
      filingKind: this.filingKind || "all",
      naics: this.naics?.trim() || "",
    };
    const userSince = this.since?.trim();
    const scope = JSON.stringify([
      filters,
      userSince,
    ]);
    // Never replay narrower queries from a previous user configuration.
    const previous = checkpoint?.scope && checkpoint.scope !== scope
      ? undefined
      : checkpoint;
    const saved = previous?.scan;
    const budget = filters.state === "ALL"
      ? MAX_POLL_REQUESTS
      : filters.filingKind === "all"
        ? MAX_STATE_REQUESTS
        : MAX_KIND_REQUESTS;
    // On resumption, leave at least one request for pending work.
    const limit = saved && budget === MAX_KIND_REQUESTS
      ? MAX_LIMIT
      : this.pollLimit ?? DEFAULT_POLL_LIMIT;
    const first = await this._fetchFilings(limit);
    const expand = first.length === limit && limit < MAX_LIMIT;
    const recent = expand
      ? await this._fetchFilings(MAX_LIMIT)
      : first;
    // Keep both responses in case the feed changed between requests.
    const rows = expand
      ? recent.concat(first)
      : first.slice();
    const mainCount = rows.length;
    const latest = rows[0]?.filing_date;
    const overlap = previousFilingDay(latest);
    const boundary = checkpoint
      ? previous?.overlap
      : overlap;
    // Freeze both ends of a pass. A newer main response on a later poll
    // cannot move the date floor of state or kind queries still in flight.
    const scan = saved
      ? {
        ...saved,
        pending: saved.pending.slice(),
      }
      : {
        since: boundary && (!userSince || boundary > userSince)
          ? boundary
          : userSince,
        nextOverlap: overlap ?? boundary,
        initial: !checkpoint,
        latest,
        pending: [],
      };
    if (!saved && recent.length === MAX_LIMIT && (!scan.since || recent.at(-1).filing_date >= scan.since)) {
      this._split(scan, filters);
    }
    const remaining = budget - (expand ? 2 : 1);
    // If a whole new day displaced the main window, refresh the state
    // windows without losing the older queue. Always resume on the next tick.
    scan.refreshed = Boolean(saved && !saved.refreshed && filters.state === "ALL"
      && recent.length === MAX_LIMIT && recent.at(-1).filing_date > previous.latest);
    if (scan.refreshed) {
      // These windows are a preview. Recheck them at the same floor on
      // the next full pass, including any newly saturated states.
      scan.nextOverlap = boundary;
      for (const state of splitFilingFilters(filters).slice(0, remaining)) {
        rows.push(...await this._fetchFilings(MAX_LIMIT, {
          ...state,
          since: scan.since,
        }));
      }
    } else {
      await this._catchUp(rows, scan, remaining);
    }
    const incomplete = scan.incomplete || (scan.pending.length > 0 && previous?.incomplete);
    if (incomplete && !previous?.incomplete) {
      console.warn("FilingWire returned 500 rows for a single state and filing kind. Older matches may be hidden. Keeping the previous date boundary and retrying. Consider narrowing the filters.");
    }

    const history = await this._emitFilings({
      rows,
      mainCount,
      checkpoint,
      scan,
      limit,
    });
    await this._setCheckpoint({
      scope,
      latest,
      overlap: scan.pending.length || scan.incomplete
        ? boundary
        : scan.nextOverlap,
      scan: scan.pending.length
        ? scan
        : undefined,
      incomplete,
      ...history,
    });
  },
  sampleEmit,
};
