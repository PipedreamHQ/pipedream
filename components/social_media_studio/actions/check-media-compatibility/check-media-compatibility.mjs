import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-check-media-compatibility",
  name: "Check Media Compatibility",
  description: "Checks images and videos against the rules of every destination before publishing. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    targets: {
      type: "string",
      label: "Targets",
      description: "Enter JSON. A JSON array, for example from an earlier step.",
    },
    fileIds: {
      propDefinition: [
        socialMediaStudio,
        "fileIds",
      ],
      description: "Ordered media library file IDs from \"Create Media Upload URLs\" or \"Find Media Files\". Upload the actual bytes with HTTP PUT first. Use a matching postType. On update, replaces all attachments; [] clears them. Separate several values with commas.",
      optional: true,
    },
    files: {
      type: "string",
      label: "Files",
      description: "Local file metadata for a check BEFORE uploading. Supply this OR fileIds, never both. Empty array checks a text post. Include the measured width, height, duration, codec and frame rate when known — every omitted property becomes a needs_review warning instead of a pass. Enter JSON. A JSON array, for example from an earlier step.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "validate_post_media",
      args: {
        targets: this.targets,
        fileIds: this.fileIds,
        files: this.files,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Check Media Compatibility\"", response));
    return response;
  },
};
