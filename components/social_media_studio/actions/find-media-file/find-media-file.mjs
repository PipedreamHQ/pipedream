import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-media-file",
  name: "Find Media File",
  description: "Returns a file of the media library. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    id: {
      propDefinition: [
        socialMediaStudio,
        "fileId",
      ],
      description: "File ID.",
    },
    verifyUpload: {
      type: "boolean",
      label: "Verify Upload",
      description: "Check uploaded object type and size (default false)",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_media_file",
      args: {
        id: this.id,
        verifyUpload: this.verifyUpload,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Media File\"", response));
    return response;
  },
};
