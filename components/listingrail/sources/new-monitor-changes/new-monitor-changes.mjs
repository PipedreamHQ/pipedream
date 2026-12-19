import listingrail from "../../listingrail.app.mjs";
import { emitChanges } from "../../common/events.mjs";
import { MAX_FIRST_RUN_EVENTS } from "../../common/constants.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "listingrail-new-monitor-changes",
  name: "New Monitor Changes",
  description: "Emit new events from the latest check of an existing Listingrail daily data feed monitor, including price-changed and removed listings. Use **List Monitors** to find a monitor ID. [See the documentation](https://listingrail.com/feeds.md)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    listingrail,
    db: "$.service.db",
    monitorId: {
      propDefinition: [
        listingrail,
        "monitorId",
      ],
    },
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: 60 * 60 * 6,
      },
    },
  },
  methods: {
    _getLastCheckedAt() {
      return this.db.get("lastCheckedAt");
    },
    _setLastCheckedAt(checkedAt) {
      this.db.set("lastCheckedAt", checkedAt);
    },
  },
  async run() {
    const response = await this.listingrail.getMonitorChanges({
      monitorId: this.monitorId,
    });
    const changes = response.changes;
    if (!changes?.checked_at) return;
    const checkedAt = changes.checked_at;
    const lastCheckedAt = this._getLastCheckedAt();
    if (lastCheckedAt === checkedAt) return;
    const isFirstRun = !lastCheckedAt;
    emitChanges.call(
      this,
      changes,
      response.id,
      checkedAt,
      isFirstRun
        ? MAX_FIRST_RUN_EVENTS
        : undefined,
    );
    this._setLastCheckedAt(checkedAt);
  },
  sampleEmit,
};
