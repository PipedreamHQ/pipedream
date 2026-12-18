import reachium from "../../reachium.app.mjs";

export default {
  key: "reachium-get-campaign",
  name: "Get Campaign",
  description: "Get one Reachium campaign's details: `name`, `status`, `type`, `created_at`, `activated_at`,"
    + " `paused_reason`, and its reply-agent settings (`reply_agent_enabled`, `reply_agent_daily_cap`)."
    + " Use **List Campaigns** first to find the campaign ID."
    + " For the leads in the campaign and how far each one has progressed, use **List Campaign Leads**."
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
  },
  async run({ $ }) {
    const { data } = await this.reachium.getCampaign({
      $,
      campaignId: this.campaignId,
    });
    $.export("$summary", `Retrieved campaign ${data.id}: ${data.name}`);
    return data;
  },
};
