import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import filingwire from "../../filingwire.app.mjs";
import {
  DEFAULT_POLL_LIMIT,
  FILING_KIND_OPTIONS,
  MAX_FIRST_RUN_EVENTS,
  MAX_LIMIT,
  STATE_OPTIONS,
} from "../../common/constants.mjs";
import {
  agencyFilingId,
  normalizeState,
  previousFilingDay,
  summarizeFiling,
  timestampOrNow,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "filingwire-new-filings",
  name: "New Filings",
  description: "Emit new public-record US business filings from the FilingWire Agency REST API, filtered by state, NAICS code, filing kind and since date. Polls every 15 minutes by default, dedupes by filing identity and requires a connected FilingWire Agency API key. [See the documentation](https://filings.listingrail.com/docs)",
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
      this.db.set("checkpoint", checkpoint);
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
    async _catchUp(rows, since) {
      // The API has no cursor or offset. Split a full window once, without
      // widening any user filter or recursively scanning the feed.
      const allStates = normalizeState(this.state) === "ALL";
      if (!allStates && this.filingKind && this.filingKind !== "all") {
        return;
      }
      const options = allStates
        ? STATE_OPTIONS
        : FILING_KIND_OPTIONS;
      const filter = allStates
        ? "state"
        : "filingKind";
      for (const { value } of options) {
        if (value.toLowerCase() !== "all") {
          rows.push(...await this._fetchFilings(MAX_LIMIT, {
            [filter]: value,
            since,
          }));
        }
      }
    },
  },
  async run() {
    const checkpoint = this._getCheckpoint();
    const limit = this.pollLimit ?? DEFAULT_POLL_LIMIT;
    const first = await this._fetchFilings(limit);
    const expand = first.length === limit && limit < MAX_LIMIT;
    const recent = expand
      ? await this._fetchFilings(MAX_LIMIT)
      : first;
    // Keep both responses in case the feed changed between requests.
    const rows = expand
      ? recent.concat(first)
      : first.slice();

    // Keep a day of overlap for ties and late arrivals across UTC midnight.
    // The main request always retains the user's original date range.
    const overlap = previousFilingDay(rows[0]?.filing_date);
    const boundary = checkpoint
      ? checkpoint.overlap
      : overlap;
    const userSince = this.since?.trim();
    const since = boundary && (!userSince || boundary > userSince)
      ? boundary
      : userSince;
    if (recent.length === MAX_LIMIT && (!since || recent.at(-1).filing_date >= since)) {
      await this._catchUp(rows, since);
    }

    const seen = new Set(checkpoint?.ids);
    const ids = new Set();
    const previewLimit = Math.min(limit, MAX_FIRST_RUN_EVENTS);
    for (const row of rows) {
      const id = agencyFilingId(row);
      if (ids.has(id)) {
        continue;
      }
      ids.add(id);
      if (seen.has(id) || (!checkpoint && ids.size > previewLimit)) {
        continue;
      }
      this.$emit(row, {
        id,
        summary: summarizeFiling(row),
        ts: timestampOrNow(row.filing_date),
      });
    }
    // Remember the entire initial window, including rows beyond the preview.
    for (const id of seen) {
      ids.add(id);
    }
    this._setCheckpoint({
      overlap: overlap ?? checkpoint?.overlap,
      ids: Array.from(ids).slice(0, MAX_LIMIT * (STATE_OPTIONS.length + 1)),
    });
  },
  sampleEmit,
};
