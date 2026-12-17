import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import didww from "../../didww.app.mjs";
import {
  flatten, paginate,
} from "../../common/utils.mjs";

export default {
  key: "didww-new-did",
  name: "New DID",
  description: "Emit new event when a phone number (DID) is added to your DIDWW account. [See the documentation](https://doc.didww.com/api3/2026-11-19/inventory-resources/did/get-dids.html)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    didww,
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
      await this.processEvents(10);
    },
  },
  methods: {
    _getLastCreatedAt() {
      return this.db.get("lastCreatedAt");
    },
    _setLastCreatedAt(createdAt) {
      this.db.set("lastCreatedAt", createdAt);
    },
    generateMeta(did) {
      return {
        id: did.id,
        summary: `New DID +${did.number}`,
        ts: Date.parse(did.created_at),
      };
    },
    async processEvents(max) {
      const lastCreatedAt = this._getLastCreatedAt();
      const newDids = [];

      // Newest first: stop at the first DID already seen.
      const items = paginate({
        fn: (opts) => this.didww.listDids(opts),
        params: {
          sort: "-created_at",
        },
        max,
      });
      for await (const item of items) {
        const did = flatten(item);
        if (lastCreatedAt && Date.parse(did.created_at) <= Date.parse(lastCreatedAt)) {
          break;
        }
        newDids.push(did);
      }

      if (!newDids.length) {
        return;
      }
      const newestCreatedAt = newDids[0].created_at;
      for (const did of newDids.reverse()) {
        this.$emit(did, this.generateMeta(did));
      }
      // Advance the watermark only after every DID was emitted.
      this._setLastCreatedAt(newestCreatedAt);
    },
  },
  async run() {
    await this.processEvents();
  },
};
