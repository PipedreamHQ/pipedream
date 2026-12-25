import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-account-analytics",
  name: "Find Account Analytics",
  description: "Returns the followers, reach and engagement of one account. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    accountId: {
      propDefinition: [
        socialMediaStudio,
        "accountId",
      ],
      description: "Social account id from \"List Connected Accounts\".",
    },
    days: {
      type: "integer",
      label: "Days",
      description: "How many days back from today (default 30, at most 540). Ignored when startDate and endDate are sent.",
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
    locationId: {
      type: "string",
      label: "Location ID",
      description: "Google Business Profile only: one location, an id from \"Find Google Business Profile Locations\" (default: every location of the account)",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_account_analytics",
      args: {
        accountId: this.accountId,
        days: this.days,
        startDate: this.startDate,
        endDate: this.endDate,
        timezone: this.timezone,
        locationId: this.locationId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Account Analytics\"", response));
    return response;
  },
};
