import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-top-posts",
  name: "Find Top Posts",
  description: "Returns the posts with the most engagement over a period. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    days: {
      type: "integer",
      label: "Days",
      description: "How many days back from today (default 30, at most 93). Ignored when startDate and endDate are sent.",
      optional: true,
    },
    startDate: {
      type: "string",
      label: "Start Date",
      description: "First day, YYYY-MM-DD (with endDate)",
      optional: true,
    },
    endDate: {
      type: "string",
      label: "End Date",
      description: "Last day, YYYY-MM-DD (with startDate)",
      optional: true,
    },
    timezone: {
      type: "string",
      label: "Timezone",
      description: "IANA time zone for the days, such as Asia/Dhaka (default UTC)",
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "How many posts (default 5)",
      optional: true,
    },
    accountId: {
      propDefinition: [
        socialMediaStudio,
        "accountId",
      ],
      description: "Only this account (default: every account)",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_top_posts",
      args: {
        days: this.days,
        startDate: this.startDate,
        endDate: this.endDate,
        timezone: this.timezone,
        limit: this.limit,
        accountId: this.accountId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Top Posts\"", response));
    return response;
  },
};
