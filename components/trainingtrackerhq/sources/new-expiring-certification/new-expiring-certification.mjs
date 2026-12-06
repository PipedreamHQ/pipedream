import app from "../../trainingtrackerhq.app.mjs";
import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";

export default {
  key: "trainingtrackerhq-new-expiring-certification",
  name: "New Expiring Certification",
  description: "Emit new event when an approved employee training record enters your expiry lead-time window. [See the documentation](https://trainingtrackerhq.com/integrations/zapier)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    app,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    days: {
      propDefinition: [
        app,
        "days",
      ],
    },
    includeExpired: {
      propDefinition: [
        app,
        "includeExpired",
      ],
    },
  },
  methods: {
    generateMeta(record) {
      return {
        id: record.id,
        summary: `Expiring: ${record.employeeName} - ${record.trainingItemName} (${record.expiresOn})`,
        ts: Date.parse(record.expiresOn) || Date.now(),
      };
    },
  },
  async run() {
    const { data = [] } = await this.app.listExpiringCertifications({
      params: {
        days: this.days ?? 30,
        includeExpired: this.includeExpired
          ? "true"
          : "false",
        limit: 100,
      },
    });
    for (const record of data) {
      this.$emit(record, this.generateMeta(record));
    }
  },
};
