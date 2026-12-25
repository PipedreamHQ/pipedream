import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-conversations",
  name: "Find Conversations",
  description: "Returns inbox conversations and comment threads. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    kind: {
      type: "string",
      label: "Kind",
      description: "inbox: direct messages. comments: comments, mentions and shares (Google Business Profile reviews, Facebook recommendations and WordPress site comments too). all (default): both.",
      options: [
        {
          label: "Inbox",
          value: "inbox",
        },
        {
          label: "Comments",
          value: "comments",
        },
        {
          label: "All",
          value: "all",
        },
      ],
      optional: true,
    },
    unread: {
      type: "boolean",
      label: "Unread",
      description: "true: unread only. false: read only.",
      optional: true,
    },
    view: {
      type: "string",
      label: "View",
      description: "inbox (default): not archived. archive: archived only. all: both.",
      options: [
        {
          label: "Inbox",
          value: "inbox",
        },
        {
          label: "Archive",
          value: "archive",
        },
        {
          label: "All",
          value: "all",
        },
      ],
      optional: true,
    },
    platforms: {
      type: "string[]",
      label: "Platforms",
      description: "Only these platforms. Separate several values with commas. Values: FACEBOOK, INSTAGRAM, WHATSAPP, TWITTER, LINKEDIN_PAGE, TIKTOK, YOUTUBE, THREADS, BLUESKY, MASTODON, GOOGLE_MY_BUSINESS, WORDPRESS, TELEGRAM, DISCORD, SLACK.",
      optional: true,
    },
    assignee: {
      type: "string",
      label: "Assignee",
      description: "me: assigned to you. unassigned: assigned to nobody. all (default).",
      options: [
        {
          label: "Me",
          value: "me",
        },
        {
          label: "Unassigned",
          value: "unassigned",
        },
        {
          label: "All",
          value: "all",
        },
      ],
      optional: true,
    },
    replyWindow: {
      type: "string",
      label: "Reply Window",
      description: "WhatsApp, Facebook and Instagram DMs whose 24-hour reply window is open, or closes within 2 hours.",
      options: [
        {
          label: "Open",
          value: "open",
        },
        {
          label: "Closing",
          value: "closing",
        },
      ],
      optional: true,
    },
    search: {
      type: "string",
      label: "Search",
      description: "Name of the person or account, platform, or last message text.",
      optional: true,
    },
    page: {
      type: "integer",
      label: "Page",
      description: "Page number (default 1)",
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Conversations per page (default 20)",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "list_conversations",
      args: {
        kind: this.kind,
        unread: this.unread,
        view: this.view,
        platforms: this.platforms,
        assignee: this.assignee,
        replyWindow: this.replyWindow,
        search: this.search,
        page: this.page,
        limit: this.limit,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Conversations\"", response));
    return response;
  },
};
