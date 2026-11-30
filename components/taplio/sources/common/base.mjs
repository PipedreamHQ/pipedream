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
      const items = [];
      // The API lists items newest first
      for await (const item of this.taplio.paginate({
        fn: this.getResourceFn(),
        args: {
          params: {
            ...this.getParams(),
            limit: constants.MAX_POLLING_RESULTS,
          },
        },
        max: constants.MAX_POLLING_RESULTS,
      })) {
        if (!item?.id || seen.has(item.id)) {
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
