import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-posts-by-date",
  name: "Find Posts by Date",
  description: "Returns the posts scheduled or published between two dates. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    startDate: {
      type: "string",
      label: "Start Date",
      description: "Start date (ISO 8601)",
    },
    endDate: {
      type: "string",
      label: "End Date",
      description: "End date (ISO 8601)",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_calendar_posts",
      args: {
        startDate: this.startDate,
        endDate: this.endDate,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Posts by Date\"", response));
    return response;
  },
};
