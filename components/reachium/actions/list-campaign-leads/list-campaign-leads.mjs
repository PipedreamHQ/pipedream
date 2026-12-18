import reachium from "../../reachium.app.mjs";
import {
  CAMPAIGN_LEAD_STATUSES,
  DEFAULT_MAX_RESULTS,
  MAX_CAMPAIGN_LEAD_RESULTS,
  MAX_PAGE_SIZE,
} from "../../common/constants.mjs";

export default {
  key: "reachium-list-campaign-leads",
  name: "List Campaign Leads",
  description: "List the leads enrolled in a Reachium campaign with their progress, most recently updated first."
    + " Each lead includes `lead_id`, `name`, `linkedin_url`, `position`, its `state`, the booleans `accepted`,"
    + " `replied`, `booked` and `is_completed`, plus `fail_reason`, `invited_at` and `next_action_at`."
    + " Returns at most the 10,000 most recently updated leads of a campaign."
    + " Use **List Campaigns** to find the campaign ID."
    + " Pass a returned `lead_id` to **Update Lead** to tag the lead or change its status."
    + " To look up a single person by email or LinkedIn URL instead, use **Find Lead**."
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
    campaignId: {
      propDefinition: [
        reachium,
        "campaignId",
      ],
    },
    status: {
      type: "string",
      label: "Status",
      description: "Only return leads with this progress status. One of `accepted`, `replied`, `booked`,"
        + " `pending_invite`, `in_progress`, `failed`, `completed`, e.g. `replied`. Omit to return every lead.",
      options: CAMPAIGN_LEAD_STATUSES,
      optional: true,
    },
    maxResults: {
      propDefinition: [
        reachium,
        "maxResults",
      ],
      description: "Maximum number of leads to return, e.g. `200`. Defaults to `50`, cannot exceed `10000`.",
      max: MAX_CAMPAIGN_LEAD_RESULTS,
    },
  },
  async run({ $ }) {
    const max = Math.min(this.maxResults ?? DEFAULT_MAX_RESULTS, MAX_CAMPAIGN_LEAD_RESULTS);
    const leads = [];
    const items = this.reachium.paginate({
      fn: this.reachium.listCampaignLeads,
      args: {
        $,
        campaignId: this.campaignId,
        params: {
          status: this.status,
          limit: Math.min(max, MAX_PAGE_SIZE),
        },
      },
      max,
    });
    for await (const lead of items) {
      leads.push(lead);
    }
    $.export("$summary", `Found ${leads.length} lead(s) in campaign ${this.campaignId}`);
    return leads;
  },
};
