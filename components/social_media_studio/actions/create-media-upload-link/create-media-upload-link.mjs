import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-create-media-upload-link",
  name: "Create Media Upload Link",
  description: "Returns a link where anyone with it can upload up to 20 files to the media library within an hour. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    folderId: {
      propDefinition: [
        socialMediaStudio,
        "folderId",
      ],
      description: "Optional destination media folder ID.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "request_media_upload",
      args: {
        folderId: this.folderId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Create Media Upload Link\"", response));
    return response;
  },
};
