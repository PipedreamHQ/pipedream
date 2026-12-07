import bulko from "../../bulko.app.mjs";

export default {
  key: "bulko-get-campaign-stats",
  name: "Get Campaign Stats",
  description: "Get delivery and engagement statistics for a campaign. [See the documentation](https://bulko.io/api/v1/openapi.yaml)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    bulko,
    campaignId: {
      propDefinition: [
        bulko,
        "campaignId",
      ],
    },
  },
  async run({ $ }) {
    const { campaign } = await this.bulko.getCampaignStats({
      $,
      campaignId: this.campaignId,
    });
    $.export("$summary", `Retrieved stats for campaign "${campaign.name}" (${campaign.status})`);
    return campaign;
  },
};
