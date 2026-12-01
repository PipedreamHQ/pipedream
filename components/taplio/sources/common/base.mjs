import {
  ConfigurationError,
  DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
} from "@pipedream/platform";
import taplio from "../../taplio.app.mjs";
import constants from "../../common/constants.mjs";

const MAX_SEEN_IDS = 500;

export default {
  props: {
    taplio,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
  },
  hooks: {
    async deploy() {
      await this.processEvents({
        maxEmits: 10,
      });
    },
  },
  methods: {
    _getSeenIds() {
      return this.db.get("seenIds") ?? [];
    },
    _setSeenIds(ids) {
      this.db.set("seenIds", ids.slice(0, MAX_SEEN_IDS));
    },
    // Lists ordered newest first by creation can stop at the first seen item.
    stopAtSeenItem() {
      return true;
    },
    getResourceFn() {
      throw new ConfigurationError("getResourceFn is not implemented");
    },
    getParams() {
      return {};
    },
    getTs() {
      return Date.now();
    },
    getSummary() {
      throw new ConfigurationError("getSummary is not implemented");
    },
    generateMeta(item) {
      return {
        id: item.id,
        summary: this.getSummary(item),
        ts: this.getTs(item),
      };
    },
    async processEvents({ maxEmits } = {}) {
      const seenIds = this._getSeenIds();
      const seen = new Set(seenIds);
      const isFirstRun = !!maxEmits;
      const items = [];
      // The API lists items newest first. The first run reads one page; later
      // runs read every page until a seen item (or the end of the listing).
      for await (const item of this.taplio.paginate({
        fn: this.getResourceFn(),
        args: {
          params: {
            ...this.getParams(),
            limit: constants.MAX_POLLING_RESULTS,
          },
        },
        max: isFirstRun
          ? constants.MAX_POLLING_RESULTS
          : MAX_SEEN_IDS,
      })) {
        if (!item?.id) {
          continue;
        }
        if (seen.has(item.id)) {
          if (this.stopAtSeenItem()) {
            break;
          }
          continue;
        }
        items.push(item);
      }
      if (!items.length) {
        return;
      }
      const toEmit = maxEmits
        ? items.slice(0, maxEmits)
        : items;
      for (const item of toEmit.reverse()) {
        this.$emit(item, this.generateMeta(item));
      }
      this._setSeenIds([
        ...items.map(({ id }) => id),
        ...seenIds,
      ]);
    },
  },
  async run() {
    await this.processEvents();
  },
};
