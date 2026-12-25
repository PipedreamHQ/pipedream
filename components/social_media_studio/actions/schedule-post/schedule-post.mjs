import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-schedule-post",
  name: "Schedule Post",
  description: "Schedules or reschedules a post. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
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
        "postId",
      ],
      description: "Post ID.",
    },
    scheduledAt: {
      type: "string",
      label: "Scheduled At",
      description: "ISO date string (must be in the future) ISO 8601 with a time zone, for example `2026-12-31T09:30:00+06:00`.",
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
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "schedule_post",
      args: {
        id: this.id,
        scheduledAt: this.scheduledAt,
        threadParts: this.threadParts,
        firstComment: this.firstComment,
        tiktok: this.tiktok,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Schedule Post\"", response));
    return response;
  },
};
