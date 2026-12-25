import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-cancel-platform-sync-copy",
  name: "Cancel Platform Sync Copy",
  description: "Cancels a copy that has not been published. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    deliveryId: {
      type: "string",
      label: "Delivery ID",
      description: "Delivery (copy) id from \"Find Platform Sync History\".",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "cancel_platform_sync_delivery",
      args: {
        deliveryId: this.deliveryId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Cancel Platform Sync Copy\"", response));
    return response;
  },
};
