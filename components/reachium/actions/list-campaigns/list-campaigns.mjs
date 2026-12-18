import reachium from "../../reachium.app.mjs";
import {
  DEFAULT_MAX_RESULTS,
  MAX_PAGE_SIZE,
} from "../../common/constants.mjs";

export default {
  key: "reachium-list-campaigns",
  name: "List Campaigns",
  description: "List the LinkedIn outreach campaigns in the Reachium workspace, newest first."
    + " Returns each campaign's `id`, `name`, `status`, `type`, `created_at` and `activated_at`."
    + " Use this to resolve a campaign name to its ID, then **Get Campaign** for its reply-agent settings"
    + " or **List Campaign Leads** for per-lead progress."
    + " [See the documentation](https://app.reachium.io/api/v1/openapi.json)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    reachium,
    maxResults: {
      propDefinition: [
        reachium,
        "maxResults",
      ],
    },
  },
  async run({ $ }) {
    const max = this.maxResults ?? DEFAULT_MAX_RESULTS;
    const campaigns = [];
    const items = this.reachium.paginate({
      fn: this.reachium.listCampaigns,
      args: {
        $,
        params: {
          limit: Math.min(max, MAX_PAGE_SIZE),
        },
      },
      max,
    });
    for await (const campaign of items) {
      campaigns.push(campaign);
    }
    $.export("$summary", `Found ${campaigns.length} campaign(s)`);
    return campaigns;
  },
};
