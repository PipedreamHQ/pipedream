import listingrail from "../../listingrail.app.mjs";
import { buildFilters } from "../../common/utils.mjs";
import { emitChanges } from "../../common/events.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "listingrail-listing-changes-instant",
  name: "New Listing Changes (Instant)",
  description: "Emit new events when a Listingrail daily data feed monitor posts new, price-changed or removed listings to the connected Pipedream webhook. The trigger creates a monitor that checks its portal at 06:20 UTC. [See the documentation](https://listingrail.com/feeds.md)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    listingrail,
    db: "$.service.db",
    http: "$.interface.http",
    source: {
      propDefinition: [
        listingrail,
        "source",
      ],
    },
    location: {
      propDefinition: [
        listingrail,
        "location",
      ],
    },
    listingType: {
      propDefinition: [
        listingrail,
        "listingType",
      ],
    },
    minPrice: {
      propDefinition: [
        listingrail,
        "minPrice",
      ],
    },
    maxPrice: {
      propDefinition: [
        listingrail,
        "maxPrice",
      ],
    },
    minBeds: {
      propDefinition: [
        listingrail,
        "minBeds",
      ],
    },
    monitorLimit: {
      propDefinition: [
        listingrail,
        "monitorLimit",
      ],
    },
  },
  hooks: {
    async activate() {
      const monitor = await this.listingrail.createMonitor({
        data: {
          source: this.source,
          location: this.location,
          filters: buildFilters({
            type: this.listingType,
            minPrice: this.minPrice,
            maxPrice: this.maxPrice,
            minBeds: this.minBeds,
            limit: this.monitorLimit,
          }),
          webhook_url: this.http.endpoint,
        },
      });
      this._setMonitorId(monitor.id);
    },
    async deactivate() {
      const monitorId = this._getMonitorId();
      if (!monitorId) return;
      try {
        await this.listingrail.deleteMonitor({
          monitorId,
        });
      } catch (error) {
        if (error.response?.status !== 404) throw error;
      }
    },
  },
  methods: {
    _getMonitorId() {
      return this.db.get("monitorId");
    },
    _setMonitorId(monitorId) {
      this.db.set("monitorId", monitorId);
    },
  },
  async run(event) {
    const raw = event.body;
    if (!raw) return;
    const payload = typeof raw === "string"
      ? JSON.parse(raw)
      : raw;
    if (!payload.new && !payload.price_changed && !payload.removed) return;
    const monitorId = payload.monitor_id ?? this._getMonitorId();
    emitChanges.call(this, payload, monitorId, payload.checked_at);
  },
  sampleEmit,
};
