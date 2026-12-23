import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import {
  CATEGORY_OPTIONS,
  ELIGIBILITY_OPTIONS,
} from "../../common/constants.mjs";
import { pollGrants } from "../../common/poller.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "grantpulse-new-grants",
  name: "New Grant",
  description: "Emit new open US federal grants from Grants.gov, filtered by keyword, category, eligibility and agency. Polls every 15 minutes by default, emits up to 50 events on the first run and never repeats a grant ID. Free public tier, no API key needed. [See the documentation](https://grants.listingrail.com/federal-grant-alerts-api)",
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
    q: {
      type: "string",
      label: "Search Term",
      description: "Keyword matched against grant title, opportunity number, agency name and synopsis, e.g. `health` or `SBIR`. Leave blank for all new grants.",
      optional: true,
    },
    category: {
      type: "string",
      label: "Category",
      description: "Filter new grants by category slug, e.g. `health-grants`. Choose `All categories` for every category.",
      options: CATEGORY_OPTIONS,
      optional: true,
      default: "all",
    },
    eligibility: {
      type: "string",
      label: "Eligibility",
      description: "Filter new grants by eligible applicant type, e.g. `nonprofit-501c3`. Choose `All eligible organizations` for no filter.",
      options: ELIGIBILITY_OPTIONS,
      optional: true,
      default: "all",
    },
    agency: {
      type: "string",
      label: "Agency Slug",
      description: "Filter new grants by agency slug, e.g. `national-institutes-of-health`. Leave blank for all agencies.",
      optional: true,
    },
    minCeiling: {
      type: "integer",
      label: "Minimum Award Ceiling (USD)",
      description: "Only emit grants with an award ceiling, estimated funding or agency historical median at least this many US dollars, e.g. `250000`.",
      optional: true,
      min: 0,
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
