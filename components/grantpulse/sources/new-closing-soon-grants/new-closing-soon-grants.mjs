import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import {
  CATEGORY_OPTIONS,
  DEFAULT_CLOSING_DAYS,
  ELIGIBILITY_OPTIONS,
  MAX_CLOSING_DAYS,
} from "../../common/constants.mjs";
import { pollGrants } from "../../common/poller.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "grantpulse-new-closing-soon-grants",
  name: "New Closing Soon Grant",
  description: "Emit new US federal grants whose application deadline enters the chosen closing window, sorted by nearest close date. Polls every 15 minutes by default, emits up to 50 events on the first run and never repeats a grant ID. Free public tier, no API key needed. [See the documentation](https://grants.listingrail.com/federal-grant-alerts-api)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    db: "$.service.db",
    days: {
      type: "integer",
      label: "Closing Within Days",
      description: "Window of upcoming close dates in days, e.g. `30`. Between 1 and 365; defaults to `30`.",
      optional: true,
      min: 1,
      max: MAX_CLOSING_DAYS,
      default: DEFAULT_CLOSING_DAYS,
    },
    q: {
      type: "string",
      label: "Search Term",
      description: "Keyword matched against grant title, opportunity number, agency name and synopsis, e.g. `health` or `workforce`. Leave blank for all closing grants.",
      optional: true,
    },
    category: {
      type: "string",
      label: "Category",
      description: "Filter grants by category slug, e.g. `health-grants`. Choose `All categories` for every category.",
      options: CATEGORY_OPTIONS,
      optional: true,
      default: "all",
    },
    eligibility: {
      type: "string",
      label: "Eligibility",
      description: "Filter grants by eligible applicant type, e.g. `nonprofit-501c3`. Choose `All eligible organizations` for no filter.",
      options: ELIGIBILITY_OPTIONS,
      optional: true,
      default: "all",
    },
    agency: {
      type: "string",
      label: "Agency Slug",
      description: "Filter grants by agency slug, e.g. `national-institutes-of-health`. Leave blank for all agencies.",
      optional: true,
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
