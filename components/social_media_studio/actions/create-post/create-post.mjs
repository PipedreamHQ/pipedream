import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-create-post",
  name: "Create Post",
  description: "Publishes a post now or schedules it on one connected account. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    text: {
      type: "string",
      label: "Text",
      description: "Post content text. With threadParts, this is the head post of the chain. Held to the platform's caption limit (see metaData). On YOUTUBE it is the video title (at most 100 characters) unless metaData.title is set.",
    },
    socialMedia: {
      type: "string",
      label: "Social Media",
      description: "Target social media platform.",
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
    },
    description: {
      type: "string",
      label: "Description",
      description: "YouTube video description (at most 5000 bytes), separate from the title. An empty string clears it.",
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
    threadParts: {
      type: "string",
      label: "Thread Parts",
      description: "A multi-post chain: the posts that follow the head post, in order. Supported platforms only: TWITTER, THREADS, BLUESKY, MASTODON. The post's own text is the head post, so threadParts[0] is the FIRST REPLY, not the head. A 3-post chain is text plus 2 thread parts. Limits: 24 parts everywhere, and per platform TWITTER 280 characters / 20 media, THREADS 500 characters / 20 media, BLUESKY 300 graphemes / 4 media, MASTODON 500 characters / 4 media. BLUESKY counts GRAPHEMES, not characters, so one emoji is one unit there. Each part is an object { text, fileIds }; a plain string is accepted and read as { text }. A part needs text or fileIds, or both. Any other target rejects this field with an error — for those platforms put the whole message in text. Omit the field for a single post; pass [] to clear an existing chain. Publishing is best effort past the head: if a part fails the head stays ... A JSON array, for example from an earlier step.",
      optional: true,
    },
    firstComment: {
      type: "string",
      label: "First Comment",
      description: "One comment posted automatically under the post right after it publishes — usually hashtags or a link. Supported platforms only: FACEBOOK, INSTAGRAM, TWITTER, YOUTUBE, BLUESKY, MASTODON. Per-platform character limits: FACEBOOK 8000, INSTAGRAM 2200, TWITTER 280, YOUTUBE 10000, BLUESKY 300, MASTODON 500. Over the limit is a 400. A target that does not support a first comment is NOT rejected: the post publishes there without the comment and the response carries a warning { code: \"FIRST_COMMENT_UNSUPPORTED\", platforms: [...] }. With threadParts the comment goes under the LAST part of the chain, not the head post. Omit the field to leave an existing comment untouched; pass \"\" to clear it. Delivery is tracked on the post as firstCommentStatus (pending, posted, failed, skipped).",
      optional: true,
    },
    tiktok: {
      type: "object",
      label: "TikTok",
      description: "TikTok only: the publishing options TikTok requires. TikTok rejects a post that has no privacy level, so this object is required on every TikTok post. privacyLevel is limited to the values \"Find TikTok Creator Info\" returns in privacy_level_options for the account (a private account cannot use PUBLIC_TO_EVERYONE). Duet and stitch default to on. Any non-TikTok target rejects this field with an error. Enter JSON.",
      optional: true,
    },
    metaData: {
      type: "object",
      label: "Meta Data",
      description: "Platform-specific publishing options. Required per platform: DEV_TO needs devToTitle (the article title, up to 128 characters not counting spaces; text is the Markdown body, at most 800 KB; optional devToTags, comma-separated, up to 4). DEV_TO cannot carry a video: a video post there publishes the article without the video and answers with a VIDEO_LEFT_OUT warning. PINTEREST needs boardId (from \"Find Pinterest Boards\"). WORDPRESS needs wpTitle. SLACK needs slackChannelIds (from \"Find Slack Channels\"). GOOGLE_MY_BUSINESS needs gmbLocationId (a location id from \"Find Google Business Profile Locations\") and takes the gmb* keys listed in metaData's properties: a STANDARD post (the default) or a CTA post with a button (gmbCtaType; every button but CALL needs gmbCtaUrl), an EVENT, or an OFFER (gmbEventTitle, gmbEventStart, gmbEventEnd; an offer also its coupon, redeem link and terms); text ...",
      optional: true,
    },
    postType: {
      type: "string",
      label: "Post Type",
      description: "Post type (default: TEXT). Match the media: one video is VIDEO (or REEL), one picture IMAGE, several pictures MULTIPLE_IMAGES (CAROUSEL on Instagram, Threads and LinkedIn). Pictures and videos together only as an Instagram or Threads CAROUSEL; other platforms cannot mix them (MIXED_MEDIA), so post the video separately.",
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
    scheduledAt: {
      type: "string",
      label: "Scheduled At",
      description: "ISO date string for scheduling (must be future) ISO 8601 with a time zone, for example `2026-12-31T09:30:00+06:00`.",
      optional: true,
    },
    accountId: {
      propDefinition: [
        socialMediaStudio,
        "accountId",
      ],
      description: "Social account to post from — accepts either the platform accountId or the account ID from \"List Connected Accounts\". Optional when exactly one account is connected for the platform.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "create_post",
      args: {
        text: this.text,
        socialMedia: this.socialMedia,
        description: this.description,
        fileIds: this.fileIds,
        threadParts: this.threadParts,
        firstComment: this.firstComment,
        tiktok: this.tiktok,
        metaData: this.metaData,
        postType: this.postType,
        scheduledAt: this.scheduledAt,
        accountId: this.accountId,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Create Post\"", response));
    return response;
  },
};
