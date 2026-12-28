import grantpulse from "../../grantpulse.app.mjs";
import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import { DEFAULT_CLOSING_DAYS } from "../../common/constants.mjs";
import {
  POLL_METHODS,
  pollGrants,
} from "../../common/poller.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "grantpulse-new-closing-soon-grants",
  name: "New Closing Soon Grant",
  description: "Emit new US federal grants whose application deadline enters the chosen closing window, sorted by nearest close date. Polls every 15 minutes by default, emits up to 50 events on the first run and deduplicates events by grant ID. Free public tier, no API key needed. [See the documentation](https://grants.listingrail.com/federal-grant-alerts-api)",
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
    days: {
      propDefinition: [
        grantpulse,
        "closingWithinDays",
      ],
      default: DEFAULT_CLOSING_DAYS,
    },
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
  },
  async run() {
    await pollGrants(this, {
      params: {
        q: this.q,
        category: this.category,
        eligibility: this.eligibility,
        agency: this.agency,
        closingWithinDays: this.days || DEFAULT_CLOSING_DAYS,
        sort: "close_date",
      },
      summaryPrefix: "Grant closing soon",
    });
  },
  sampleEmit,
};
