import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import railwatch from "../../railwatch.app.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "railwatch-new-change-alert",
  name: "New Change Alert",
  version: "0.0.1",
  description: "Emit new event when RailWatch detects a new 2GIS business listing or a change to business name, category, status, location, or URL (or any other configured vertical).",
  type: "source",
  dedupe: "unique",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    railwatch,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    watchId: {
      propDefinition: [
        railwatch,
        "watchId",
      ],
      optional: true,
    },
    vertical: {
      propDefinition: [
        railwatch,
        "vertical",
      ],
      default: "2gis-places-saas",
      optional: true,
    },
    limit: {
      propDefinition: [
        railwatch,
        "limit",
      ],
      optional: true,
    },
  },
  methods: {
    _getLastTs() {
      return this.db.get("lastTs") || 0;
    },
    _setLastTs(ts) {
      this.db.set("lastTs", ts);
    },
    generateMeta(alert) {
      const parsed = Date.parse(alert.detectedAt || "");
      const ts = Number.isNaN(parsed)
        ? Date.now()
        : parsed;
      return {
        id: alert.eventId || alert.id,
        summary: alert.title || `${alert.changeType || "change"} on ${alert.watchName || alert.watchId}`,
        ts,
      };
    },
  },
  async run() {
    const lastTs = this._getLastTs();
    const events = await this.railwatch.getRecentAlerts(this, {
      watchId: this.watchId,
      limit: this.limit || 25,
    });
    const filtered = this.vertical
      ? events.filter((item) => item.vertical === this.vertical)
      : events;

    let maxTs = lastTs;
    for (const alert of filtered.slice().reverse()) {
      const meta = this.generateMeta(alert);
      if (meta.ts >= lastTs) {
        this.$emit(alert, meta);
        if (meta.ts > maxTs) {
          maxTs = meta.ts;
        }
      }
    }
    if (maxTs > lastTs) {
      this._setLastTs(maxTs);
    }
  },
  sampleEmit,
};
