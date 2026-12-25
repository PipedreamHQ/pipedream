import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-publish-or-schedule-a-draft",
  name: "Publish or Schedule a Draft",
  description: "Turns a draft into a post that publishes now or at a future time. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    id: {
      propDefinition: [
        socialMediaStudio,
        "draftId",
      ],
      description: "Draft ID.",
    },
    scheduledAt: {
      type: "string",
      label: "Scheduled At",
      description: "ISO date for scheduling (optional, must be future) ISO 8601 with a time zone, for example `2026-12-31T09:30:00+06:00`.",
      optional: true,
    },
    fileIds: {
      propDefinition: [
        socialMediaStudio,
        "fileIds",
      ],
      description: "Ordered media library file IDs from \"Create Media Upload URLs\" or \"Find Media Files\". Upload the actual bytes with HTTP PUT first. Use a matching postType. On update, replaces all attachments; [] clears them. Separate several values with commas.",
      optional: true,
    },
    tiktok: {
      type: "object",
      label: "TikTok",
      description: "TikTok only: the publishing options TikTok requires. TikTok rejects a post that has no privacy level, so this object is required on every TikTok post. privacyLevel is limited to the values \"Find TikTok Creator Info\" returns in privacy_level_options for the account (a private account cannot use PUBLIC_TO_EVERYONE). Duet and stitch default to on. Any non-TikTok target rejects this field with an error. Enter JSON.",
      optional: true,
    },
    accountId: {
      propDefinition: [
        socialMediaStudio,
        "accountId",
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "convert_draft",
      args: {
        id: this.id,
        scheduledAt: this.scheduledAt,
        fileIds: this.fileIds,
        tiktok: this.tiktok,
        accountId: this.accountId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Publish or Schedule a Draft\"", response));
    return response;
  },
};
