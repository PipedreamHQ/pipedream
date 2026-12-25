import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-account-content-analytics",
  name: "Find Account Content Analytics",
  description: "Returns the numbers of each post or video of one account. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
    kind: {
      type: "string",
      label: "Kind",
      description: "What to list (default: the platform's main kind, posts, videos on YouTube or pins on Pinterest)",
      options: [
        {
          label: "Posts",
          value: "posts",
        },
        {
          label: "Videos",
          value: "videos",
        },
        {
          label: "Stories",
          value: "stories",
        },
        {
          label: "Pins",
          value: "pins",
        },
        {
          label: "Top pins",
          value: "top_pins",
        },
        {
          label: "Top video pins",
          value: "top_video_pins",
        },
      ],
      optional: true,
    },
    sortBy: {
      type: "string",
      label: "Sort by",
      description: "Pinterest top_pins and top_video_pins only: the metric to rank by.",
      options: [
        {
          label: "Impression",
          value: "IMPRESSION",
        },
        {
          label: "Engagement",
          value: "ENGAGEMENT",
        },
        {
          label: "Outbound click",
          value: "OUTBOUND_CLICK",
        },
        {
          label: "Pin click",
          value: "PIN_CLICK",
        },
        {
          label: "Save",
          value: "SAVE",
        },
      ],
      optional: true,
    },
    days: {
      type: "integer",
      label: "Days",
      description: "How many days back from today (default 30, at most 90). Ignored when startDate and endDate are sent.",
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
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_account_content_analytics",
      args: {
        accountId: this.accountId,
        kind: this.kind,
        sortBy: this.sortBy,
        days: this.days,
        startDate: this.startDate,
        endDate: this.endDate,
        timezone: this.timezone,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Account Content Analytics\"", response));
    return response;
  },
};
