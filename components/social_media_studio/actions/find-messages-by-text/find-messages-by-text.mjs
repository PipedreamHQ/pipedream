import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-find-messages-by-text",
  name: "Find Messages by Text",
  description: "Searches the text of inbox messages and comments. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    socialMediaStudio,
    query: {
      type: "string",
      label: "Query",
      description: "Words to find (at least 2 letters or digits).",
    },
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
    platforms: {
      type: "string[]",
      label: "Platforms",
      description: "Only these platforms. Separate several values with commas. Values: FACEBOOK, INSTAGRAM, WHATSAPP, TWITTER, LINKEDIN_PAGE, TIKTOK, YOUTUBE, THREADS, BLUESKY, MASTODON, GOOGLE_MY_BUSINESS, WORDPRESS, TELEGRAM, DISCORD, SLACK.",
      optional: true,
    },
    accountIds: {
      propDefinition: [
        socialMediaStudio,
        "accountIds",
      ],
      description: "Only these connected accounts (ids from \"List Connected Accounts\"). Separate several values with commas.",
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
    unread: {
      type: "boolean",
      label: "Unread",
      description: "true: unread conversations only. false: read only.",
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
    limit: {
      type: "integer",
      label: "Limit",
      description: "Results per page (default 20).",
      optional: true,
    },
    cursor: {
      type: "string",
      label: "Cursor",
      description: "nextCursor of the previous page.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "search_inbox_messages",
      args: {
        query: this.query,
        kind: this.kind,
        platforms: this.platforms,
        accountIds: this.accountIds,
        view: this.view,
        unread: this.unread,
        assignee: this.assignee,
        limit: this.limit,
        cursor: this.cursor,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully retrieved results for \"Find Messages by Text\"", response));
    return response;
  },
};
