import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-analytics-overview",
  name: "Find Analytics Overview",
  description: "Returns totals for followers, reach and engagement across accounts over a period. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
    accountId: {
      propDefinition: [
        socialMediaStudio,
        "accountId",
      ],
      description: "Only this account (default: every account)",
      optional: true,
    },
    includeDaily: {
      type: "boolean",
      label: "Include Daily",
      description: "Add the day-by-day series (default false)",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_analytics_overview",
      args: {
        days: this.days,
        startDate: this.startDate,
        endDate: this.endDate,
        timezone: this.timezone,
        accountId: this.accountId,
        includeDaily: this.includeDaily,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Analytics Overview\"", response));
    return response;
  },
};
