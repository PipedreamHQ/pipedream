import { ConfigurationError } from "@pipedream/platform";
import pulsepost from "../../pulsepost.app.mjs";
import constants from "../../common/constants.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "pulsepost-create-post",
  name: "Create Post",
  description: "Save a draft, schedule a post or publish right away on one or more PulsePost channels. [See the documentation](https://nindzia.com/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    pulsepost,
    channelIds: {
      propDefinition: [
        pulsepost,
        "channelIds",
      ],
    },
    content: {
      type: "string",
      label: "Content",
      description: "The text of the post, e.g. `Our new feature is live! https://nindzia.com`",
    },
    type: {
      type: "string",
      label: "Post Type",
      description: "Draft keeps the post in your PulsePost calendar for review; Schedule publishes at **Date**; Publish Now posts right away. Example: `schedule`",
      options: constants.POST_TYPE_OPTIONS,
      default: "draft",
    },
    date: {
      type: "string",
      label: "Date",
      description: "When to publish, in ISO 8601 format (e.g. `2026-12-31T15:00:00Z`). Required for Schedule; defaults to now otherwise.",
      optional: true,
    },
    mediaUrls: {
      type: "string[]",
      label: "Media URLs",
      description: "Publicly accessible image or video URLs only (public http/https URLs; local file paths and Pipedream /tmp file references are not supported), e.g. `[\"https://example.com/photo.jpg\"]`",
      optional: true,
    },
    comments: {
      type: "string[]",
      label: "Thread Replies",
      description: "Optional follow-up posts or first comments, in order, e.g. `[\"Link in the first comment: https://nindzia.com\"]`",
      optional: true,
    },
    tags: {
      type: "string[]",
      label: "Tags",
      description: "Optional PulsePost tags (classic API keys only), e.g. `[\"launch\", \"promo\"]`",
      optional: true,
    },
    settings: {
      type: "object",
      label: "Provider Settings",
      description: "Optional network-specific settings as a JSON object, e.g. `{\"title\": \"My video\", \"privacy\": \"public\"}`",
      optional: true,
    },
    shortLink: {
      type: "boolean",
      label: "Shorten Links",
      description: "Shorten URLs in the post content (classic API keys only). Example: `false`",
      optional: true,
      default: false,
    },
  },
  async run({ $ }) {
    const channelIds = utils.parseList(this.channelIds);
    if (!channelIds.length) {
      throw new ConfigurationError("Select at least one channel");
    }
    if (!String(this.content || "").trim()) {
      throw new ConfigurationError("Content cannot be empty");
    }
    if (this.type === "schedule" && !this.date) {
      throw new ConfigurationError("Choose a Date to schedule the post");
    }
    const parsedDate = this.date
      ? new Date(this.date)
      : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      throw new ConfigurationError("Date is not a valid date and time");
    }
    const date = parsedDate.toISOString();
    const results = await this.pulsepost.createPost({
      $,
      channelIds,
      content: this.content,
      type: this.type,
      date,
      mediaUrls: utils.parseList(this.mediaUrls),
      comments: utils.parseList(this.comments),
      tags: utils.parseList(this.tags),
      settings: utils.parseObject(this.settings, "Provider Settings"),
      shortLink: Boolean(this.shortLink),
    });
    const ids = results.map((result) => result?.postId || result?.id).filter(Boolean);
    $.export("$summary", `Successfully created ${ids.length} post${ids.length === 1
      ? ""
      : "s"} (${this.type})`);
    return {
      id: ids[0] || null,
      post_ids: ids,
      post_type: this.type,
      publish_date: date,
      channel_ids: channelIds,
      results,
    };
  },
};
