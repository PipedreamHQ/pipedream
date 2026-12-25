import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-media-upload-link",
  name: "Find Media Upload Link",
  description: "Returns the files that were uploaded through an upload link. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    requestId: {
      type: "string",
      label: "Request ID",
      description: "requestId returned by \"Create Media Upload Link\".",
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_media_upload",
      args: {
        requestId: this.requestId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Media Upload Link\"", response));
    return response;
  },
};
