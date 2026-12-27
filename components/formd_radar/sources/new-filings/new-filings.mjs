import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import formdRadar from "../../formd_radar.app.mjs";
import {
  DEFAULT_PAID_POLL_LIMIT,
  MAX_CHECKPOINT_IDS,
  MAX_FIRST_RUN_EVENTS,
  MAX_PAGES_PER_POLL,
  MAX_RECENT_PAGES,
} from "../../common/constants.mjs";
import {
  digestString,
  filingEventId,
  filingMetadata,
  filingPageDigest,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "formd_radar-new-filings",
  name: "New Filings",
  description: "Emit new operating-startup Form D raises from the paid FormD Radar REST API with unmasked executives, domains and full filing details. Polls every 15 minutes by default, dedupes by accession number and requires a connected FormD Radar API key. [See the documentation](https://formd.listingrail.com/docs)",
  version: "0.0.4",
  type: "source",
  dedupe: "unique",
  props: {
    formdRadar,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    industry: {
      propDefinition: [
        formdRadar,
        "industry",
      ],
    },
    state: {
      propDefinition: [
        formdRadar,
        "state",
      ],
    },
    minAmount: {
      propDefinition: [
        formdRadar,
        "minAmount",
      ],
    },
    search: {
      propDefinition: [
        formdRadar,
        "search",
      ],
    },
    pollLimit: {
      propDefinition: [
        formdRadar,
        "filingsPollLimit",
      ],
    },
  },
  methods: {
    _getCheckpoint() {
      const saved = this.db.get("checkpoint");
      if (!saved || saved.suppressed) {
        return saved;
      }
      // The old format mixed emitted and skipped IDs, and saved an unverified offset.
      // Preserve the exclusions and rescan from the last completed date.
      const { scan } = saved;
      const setup = scan?.initialStart;
      return {
        date: setup
          ? scan.date
          : saved.date,
        suppressed: setup
          ? scan.ids
          : saved.ids,
        ids: setup
          ? []
          : scan?.ids,
        scan: {
          initialStart: setup,
        },
      };
    },
    _setCheckpoint(checkpoint) {
      return this.db.set("checkpoint", checkpoint);
    },
    async _getPage(offset, limit) {
      const { filings } = await this.formdRadar.searchFilings({
        $: this,
        industry: this.industry,
        state: this.state,
        minAmount: this.minAmount,
        search: this.search,
        limit,
        offset,
      });
      if (!Array.isArray(filings) || filings.some((row) => !/^\d{4}-\d{2}-\d{2}$/.test(row.filed_date))) {
        throw new Error("Expected an array of dated FormD Radar filings");
      }
      return filings;
    },
    async _emitPage(filings, {
      date, initialStart, firstRun, offset, previousHead, seen, suppressed,
    }) {
      let reachedHead = false;
      for (const row of filings) {
        const metadata = filingMetadata(row);
        if (metadata.id === previousHead || seen.has(metadata.id) || suppressed.has(metadata.id)) {
          reachedHead = true;
          continue;
        }
        if (row.filed_date < date && (!firstRun || offset)) {
          continue;
        }
        // Only the first page supplies setup events. During a long setup, ingestion
        // time distinguishes new arrivals on pages we have never visited.
        const inSetup = initialStart && row.filed_date <= date;
        const historical = firstRun
          ? offset > 0 || seen.size >= MAX_FIRST_RUN_EVENTS
          : inSetup && !(Date.parse(row.ingested_at) >= initialStart);
        if (historical) {
          suppressed.add(metadata.id);
        } else {
          await this.$emit(row, metadata);
          seen.add(metadata.id);
        }
      }
      return reachedHead;
    },
  },
  async run() {
    const checkpoint = this._getCheckpoint();
    const limit = this.pollLimit ?? DEFAULT_PAID_POLL_LIMIT;
    const initialStart = checkpoint
      ? checkpoint.scan?.initialStart
      : Date.now();
    const seen = new Set(checkpoint?.ids);
    const pages = new Set(checkpoint?.pages);
    const suppressed = new Set(checkpoint?.suppressed);
    const scan = checkpoint?.scan;
    let date = checkpoint?.date;
    let offset = scan?.offset ?? 0;
    let latest = scan?.date;
    let digest = scan?.digest;
    let head = scan?.head;
    let tail = scan?.tail;
    let checkingHead = offset > 0 && !initialStart;
    let headOffset = 0;
    let complete = false;

    for (let page = 0; page < MAX_PAGES_PER_POLL; page++) {
      // Join resumed setup pages at the last observed ID. A one-row page
      // can only check the join once per poll or it would never advance.
      const overlap = scan?.initialStart && offset > 0 && (limit > 1 || page === 0);
      let pageOffset = checkingHead
        ? headOffset
        : offset;
      if (overlap) {
        pageOffset--;
      }
      const filings = await this._getPage(pageOffset, limit);
      if ((!page || !offset) && filings.length) {
        head = filingEventId(filings[0]);
        if (!offset) {
          latest = filings[0].filed_date;
          if (!checkpoint) {
            date = latest;
          }
        }
      }

      // Large days can outlive the ID cache. An unchanged page needs no replay.
      const pageId = filingPageDigest(filings);
      const knownPage = pages.has(pageId);
      pages.add(pageId);
      const reachedHead = knownPage || await this._emitPage(filings, {
        date,
        initialStart,
        firstRun: !checkpoint,
        offset,
        previousHead: scan?.head,
        seen,
        suppressed,
      });

      // Keep every observation, even if the join moved and we need to restart.
      if (overlap && (!filings.length || filingEventId(filings[0]) !== tail)) {
        offset = 0;
        digest = undefined;
        head = undefined;
        tail = undefined;
        latest = undefined;
        continue;
      }

      // Serve prepends even if the tail moves as fast as the saved offset.
      // These reads are independent of the contiguous pass being verified.
      if (checkingHead) {
        headOffset += filings.length;
        checkingHead = !reachedHead && filings.length === limit;
        continue;
      }

      digest = digestString((digest ?? "") + pageId);
      if (filings.length < limit || filings.at(-1).filed_date < date) {
        complete = true;
        break;
      }
      offset = pageOffset + filings.length;
      if (initialStart) {
        tail = filingEventId(filings.at(-1));
      }
    }

    // An offset alone cannot prove that the prefix stayed put. Keep the old
    // floor until two full traversals agree, or one response covers the range.
    const next = {
      date,
      ids: Array.from(seen).slice(-MAX_CHECKPOINT_IDS),
      pages: Array.from(pages).slice(-MAX_RECENT_PAGES),
      suppressed: Array.from(suppressed),
    };
    if (!complete) {
      next.candidate = checkpoint?.candidate;
      next.scan = {
        offset,
        date: latest,
        digest,
        head,
        tail,
        initialStart,
      };
    } else if (latest && (!date || latest > date) && !initialStart) {
      if (!offset || digest === checkpoint?.candidate) {
        next.date = latest;
        next.suppressed = [];
      } else {
        next.candidate = digest;
      }
    }
    if (next.suppressed.length > MAX_CHECKPOINT_IDS) {
      throw new Error("Too many existing filings on the initial date. Narrow the source filters.");
    }
    await this._setCheckpoint(next);
  },
  sampleEmit,
};
