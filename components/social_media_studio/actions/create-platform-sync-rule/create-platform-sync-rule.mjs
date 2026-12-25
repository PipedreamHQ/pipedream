import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-create-platform-sync-rule",
  name: "Create Platform Sync Rule",
  description: "Copies the posts published on one account to other accounts. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    name: {
      type: "string",
      label: "Name",
      description: "Rule name.",
    },
    routes: {
      type: "string",
      label: "Routes",
      description: "Source → destination pairs, all account ids from \"Get Platform Sync Overview\". A source must have canBeSource, a destination canBeDestination. One rule may hold several sources and destinations. Enter JSON. A JSON array, for example from an earlier step.",
    },
    mode: {
      type: "string",
      label: "Mode",
      description: "auto: copies publish on their own. review: copies become drafts a person publishes. Defaults to review over MCP.",
      options: [
        {
          label: "Auto",
          value: "auto",
        },
        {
          label: "Review",
          value: "review",
        },
      ],
      optional: true,
    },
    contentTypes: {
      type: "string[]",
      label: "Content Types",
      description: "Kinds of native posts to copy (default: all four). Separate several values with commas. Values: text, image, gallery, video.",
      optional: true,
    },
    incompatiblePolicy: {
      type: "string",
      label: "Incompatible Policy",
      description: "What happens to a copy the destination cannot take as is (for example a text-only post to Instagram): skip it, or save it as a draft for review. Default skip.",
      options: [
        {
          label: "Skip",
          value: "skip",
        },
        {
          label: "Review",
          value: "review",
        },
      ],
      optional: true,
    },
    delayMinutes: {
      type: "integer",
      label: "Delay Minutes",
      description: "Minutes to wait before a copy is sent (default 0).",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "create_platform_sync_rule",
      args: {
        name: this.name,
        routes: this.routes,
        mode: this.mode,
        contentTypes: this.contentTypes,
        incompatiblePolicy: this.incompatiblePolicy,
        delayMinutes: this.delayMinutes,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Create Platform Sync Rule\"", response));
    return response;
  },
};
