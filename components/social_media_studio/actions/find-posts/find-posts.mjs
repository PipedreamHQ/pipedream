import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-posts",
  name: "Find Posts",
  description: "Returns posts by status and platform. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
    status: {
      type: "string",
      label: "Status",
      description: "Filter by post status.",
      options: [
        {
          label: "Posted",
          value: "POSTED",
        },
        {
          label: "Scheduled",
          value: "SCHEDULED",
        },
        {
          label: "Pending",
          value: "PENDING",
        },
        {
          label: "Failed",
          value: "FAILED",
        },
        {
          label: "Pending approval",
          value: "PENDING_APPROVAL",
        },
        {
          label: "Rejected",
          value: "REJECTED",
        },
      ],
      optional: true,
    },
    socialMedia: {
      type: "string",
      label: "Social Media",
      description: "Filter by platform.",
      options: [
        {
          label: "X",
          value: "TWITTER",
        },
        {
          label: "Instagram",
          value: "INSTAGRAM",
        },
        {
          label: "LinkedIn",
          value: "LINKEDIN",
        },
        {
          label: "LinkedIn Page",
          value: "LINKEDIN_PAGE",
        },
        {
          label: "Facebook",
          value: "FACEBOOK",
        },
        {
          label: "TikTok",
          value: "TIKTOK",
        },
        {
          label: "YouTube",
          value: "YOUTUBE",
        },
        {
          label: "Threads",
          value: "THREADS",
        },
        {
          label: "WhatsApp",
          value: "WHATSAPP",
        },
        {
          label: "Dribbble",
          value: "DRIBBBLE",
        },
        {
          label: "Pinterest",
          value: "PINTEREST",
        },
        {
          label: "Bluesky",
          value: "BLUESKY",
        },
        {
          label: "Mastodon",
          value: "MASTODON",
        },
        {
          label: "Google Business Profile",
          value: "GOOGLE_MY_BUSINESS",
        },
        {
          label: "WordPress",
          value: "WORDPRESS",
        },
        {
          label: "Dev.to",
          value: "DEV_TO",
        },
        {
          label: "Telegram",
          value: "TELEGRAM",
        },
        {
          label: "Discord",
          value: "DISCORD",
        },
        {
          label: "Slack",
          value: "SLACK",
        },
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "list_posts",
      args: {
        page: this.page,
        limit: this.limit,
        status: this.status,
        socialMedia: this.socialMedia,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Posts\"", response));
    return response;
  },
};
