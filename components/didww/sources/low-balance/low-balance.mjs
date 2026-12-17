import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import didww from "../../didww.app.mjs";
import { flatten } from "../../common/utils.mjs";

export default {
  key: "didww-low-balance",
  name: "New Low Balance Alert",
  description: "Emit new event when your DIDWW total balance drops below a threshold. Emits once per drop; it fires again only after the balance has gone back above the threshold. [See the documentation](https://doc.didww.com/api3/2026-11-19/inventory-resources/balance/index.html)",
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
    threshold: {
      type: "string",
      label: "Threshold",
      description: "Emit an event when the total balance (prepaid balance plus available credit) falls below this amount, e.g. `20.00`.",
    },
  },
  methods: {
    _isBelow() {
      return this.db.get("isBelow") ?? false;
    },
    _setIsBelow(isBelow) {
      this.db.set("isBelow", isBelow);
    },
  },
  async run() {
    const threshold = parseFloat(this.threshold);
    if (Number.isNaN(threshold)) {
      throw new Error(`Threshold must be a number, got "${this.threshold}"`);
    }

    const response = await this.didww.getBalance();
    const balance = flatten(response.data);
    const total = parseFloat(balance.total_balance);
    const isBelow = total < threshold;

    if (!isBelow) {
      this.db.set("episodeId", null);
      this._setIsBelow(false);
      return;
    }
    // One id per drop below the threshold, stored before emitting, so a
    // retried run re-emits the same id and dedupe suppresses the duplicate.
    let episodeId = this.db.get("episodeId");
    if (!episodeId) {
      episodeId = `low-balance-${Date.now()}`;
      this.db.set("episodeId", episodeId);
    }
    if (!this._isBelow()) {
      this.$emit(balance, {
        id: episodeId,
        summary: `DIDWW balance ${balance.total_balance} is below ${this.threshold}`,
        ts: Date.now(),
      });
    }
    this._setIsBelow(true);
  },
};
