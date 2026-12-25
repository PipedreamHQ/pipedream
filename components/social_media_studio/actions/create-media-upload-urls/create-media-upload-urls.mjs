import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-create-media-upload-urls",
  name: "Create Media Upload URLs",
  description: "Gets upload addresses for files you send to the media library with an HTTP PUT. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    files: {
      type: "string",
      label: "Files",
      description: "Image or video files to upload. Enter JSON. A JSON array, for example from an earlier step.",
    },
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
      tool: "presign_media_upload",
      args: {
        files: this.files,
        folderId: this.folderId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Create Media Upload URLs\"", response));
    return response;
  },
};
