import grantpulse from "../../grantpulse.app.mjs";
import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import {
  POLL_METHODS,
  pollGrants,
} from "../../common/poller.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "grantpulse-new-grants",
  name: "New Grant",
  description: "Emit new open US federal grants from Grants.gov, filtered by keyword, category, eligibility and agency. Polls every 15 minutes by default, emits up to 50 events on the first run and deduplicates events by grant ID. Free public tier, no API key needed. [See the documentation](https://grants.listingrail.com/federal-grant-alerts-api)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  methods: POLL_METHODS,
  props: {
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    db: "$.service.db",
    q: {
      propDefinition: [
        grantpulse,
        "q",
      ],
    },
    category: {
      propDefinition: [
        grantpulse,
        "category",
      ],
    },
    eligibility: {
      propDefinition: [
        grantpulse,
        "eligibility",
      ],
    },
    agency: {
      propDefinition: [
        grantpulse,
        "agency",
      ],
    },
    minCeiling: {
      propDefinition: [
        grantpulse,
        "minCeiling",
      ],
    },
  },
  async run() {
    await pollGrants(this, {
      params: {
        q: this.q,
        category: this.category,
        eligibility: this.eligibility,
        agency: this.agency,
        minCeiling: this.minCeiling,
        sort: "newest",
      },
      summaryPrefix: "New federal grant",
    });
  },
  sampleEmit,
};
