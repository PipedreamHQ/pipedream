import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-media-rules",
  name: "Find Media Rules",
  description: "Returns the media rules of each platform and post type. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    socialMedia: {
      type: "string",
      label: "Social Media",
      description: "Limit the answer to one platform.",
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
    postType: {
      type: "string",
      label: "Post Type",
      description: "Limit the answer to one post type; requires socialMedia.",
      options: [
        {
          label: "Text",
          value: "TEXT",
        },
        {
          label: "Image",
          value: "IMAGE",
        },
        {
          label: "Multiple images",
          value: "MULTIPLE_IMAGES",
        },
        {
          label: "Video",
          value: "VIDEO",
        },
        {
          label: "Carousel",
          value: "CAROUSEL",
        },
        {
          label: "Reel",
          value: "REEL",
        },
        {
          label: "Story",
          value: "STORY",
        },
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "get_media_rules",
      args: {
        socialMedia: this.socialMedia,
        postType: this.postType,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Media Rules\"", response));
    return response;
  },
};
