import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-media-files",
  name: "Find Media Files",
  description: "Returns the files of the media library. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    page: {
      type: "string",
      label: "Page",
      description: "Page number (default: 1) A number.",
      optional: true,
    },
    limit: {
      type: "string",
      label: "Limit",
      description: "Items per page (max 100, default: 20) A number.",
      optional: true,
    },
    folderId: {
      propDefinition: [
        socialMediaStudio,
        "folderId",
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "list_media",
      args: {
        page: this.page,
        limit: this.limit,
        folderId: this.folderId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Media Files\"", response));
    return response;
  },
};
