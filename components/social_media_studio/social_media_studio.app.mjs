import { axios } from "@pipedream/platform";

const PLATFORM_NAMES = {
  TWITTER: "X",
  INSTAGRAM: "Instagram",
  LINKEDIN: "LinkedIn",
  LINKEDIN_PAGE: "LinkedIn Page",
  FACEBOOK: "Facebook",
  TIKTOK: "TikTok",
  YOUTUBE: "YouTube",
  THREADS: "Threads",
  WHATSAPP: "WhatsApp",
  DRIBBBLE: "Dribbble",
  PINTEREST: "Pinterest",
  BLUESKY: "Bluesky",
  MASTODON: "Mastodon",
  GOOGLE_MY_BUSINESS: "Google Business Profile",
  WORDPRESS: "WordPress",
  DEV_TO: "Dev.to",
  TELEGRAM: "Telegram",
  DISCORD: "Discord",
  SLACK: "Slack",
};

const POST_STATUS = {
  POSTED: "published",
  SCHEDULED: "scheduled",
  PENDING: "not scheduled",
  FAILED: "failed",
  PENDING_APPROVAL: "waiting for approval",
  REJECTED: "rejected",
};

const PAGE_SIZE = 50;

export default {
  type: "app",
  app: "social_media_studio",
  propDefinitions: {
    accountId: {
      type: "string",
      label: "Account",
      description: "A connected social account in Social media studio.",
      async options() {
        return this.accountOptions();
      },
    },
    accountIds: {
      type: "string[]",
      label: "Accounts",
      description: "Connected social accounts in Social media studio.",
      async options() {
        return this.accountOptions();
      },
    },
    postId: {
      type: "string",
      label: "Post",
      description: "A post in Social media studio.",
      async options({ page }) {
        const { posts = [] } = await this.callTool({
          tool: "list_posts",
          args: {
            page: page + 1,
            limit: PAGE_SIZE,
          },
        });
        return posts.map((post) => ({
          label: `${this.platformName(post.socialMedia)}: ${this.clip(post.text) || "(no text)"} (${POST_STATUS[post.postStatus] || post.postStatus})`,
          value: post.id,
        }));
      },
    },
    draftId: {
      type: "string",
      label: "Draft",
      description: "A draft in Social media studio.",
      async options({ page }) {
        const { drafts = [] } = await this.callTool({
          tool: "list_drafts",
          args: {
            page: page + 1,
            limit: PAGE_SIZE,
          },
        });
        return drafts.map((draft) => ({
          label: `${draft.socialMedia
            ? `${this.platformName(draft.socialMedia)}: `
            : ""}${this.clip(draft.title || draft.text) || "(empty draft)"}`,
          value: draft.id,
        }));
      },
    },
    fileId: {
      type: "string",
      label: "Media File",
      description: "A file in the Social media studio media library.",
      async options({ page }) {
        return this.mediaFileOptions(page);
      },
    },
    fileIds: {
      type: "string[]",
      label: "Media Files",
      description: "Files in the Social media studio media library.",
      async options({ page }) {
        return this.mediaFileOptions(page);
      },
    },
    folderId: {
      type: "string",
      label: "Folder",
      description: "A folder in the Social media studio media library.",
      async options({ page }) {
        const { folders = [] } = await this.callTool({
          tool: "list_media_folders",
          args: {
            page: page + 1,
            limit: PAGE_SIZE,
          },
        });
        return folders.map((folder) => ({
          label: folder.name || folder.id,
          value: folder.id,
        }));
      },
    },
    threadId: {
      type: "string",
      label: "Conversation",
      description: "A conversation in the Social media studio inbox.",
      async options({ page }) {
        return this.conversationOptions(page);
      },
    },
    threadIds: {
      type: "string[]",
      label: "Conversations",
      description: "Conversations in the Social media studio inbox.",
      async options({ page }) {
        return this.conversationOptions(page);
      },
    },
    memberId: {
      type: "string",
      label: "Team Member",
      description: "A member of the Social media studio workspace.",
      async options({ page }) {
        if (page > 0) return [];
        const { members = [] } = await this.callTool({
          tool: "list_team_members",
        });
        return [
          {
            label: "Me (the connected user)",
            value: "me",
          },
          {
            label: "Nobody (remove the assignment)",
            value: "none",
          },
          ...members.map((member) => {
            const user = member.user || {};
            return {
              label: user.email
                ? `${user.name || user.email} (${user.email})`
                : user.name || member.id,
              value: member.id,
            };
          }),
        ];
      },
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.so-me.studio";
    },
    _headers() {
      return {
        "X-API-Key": `${this.$auth.api_key}`,
        "User-Agent": "pipedream/social_media_studio",
      };
    },
    _makeRequest({
      $ = this, path, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(),
        ...opts,
      });
    },
    // Leaves out the fields the user left empty, so the tool uses its defaults.
    _cleanArgs(args = {}) {
      return Object.fromEntries(Object.entries(args).filter(([
        , value,
      ]) => !(value === undefined
        || value === null
        || value === ""
        || (Array.isArray(value) && value.length === 0))));
    },
    // Runs one of the Social media studio posting tools (the same tools its
    // Claude and ChatGPT connectors use) through its plain HTTP endpoint.
    callTool({
      $ = this, tool, args = {},
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: `/mcp/posting/tools/${tool}`,
        data: this._cleanArgs(args),
      });
    },
    createWebhook(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/webhooks/subscriptions",
        ...opts,
      });
    },
    deleteWebhook(id, opts = {}) {
      return this._makeRequest({
        method: "DELETE",
        path: `/v1/webhooks/subscriptions/${id}`,
        ...opts,
      });
    },
    platformName(platform) {
      return PLATFORM_NAMES[platform] || platform || "";
    },
    clip(text, max = 50) {
      const value = String(text || "").replace(/\s+/g, " ")
        .trim();
      return value.length > max
        ? `${value.slice(0, max - 1)}…`
        : value;
    },
    summarize(prefix, response) {
      const list = Array.isArray(response)
        ? response
        : Object.values(response || {}).find(Array.isArray);
      return Array.isArray(list)
        ? `${prefix} (${list.length} result${list.length === 1
          ? ""
          : "s"})`
        : prefix;
    },
    async accountOptions() {
      const { accounts = [] } = await this.callTool({
        tool: "list_accounts",
      });
      return accounts.map((account) => ({
        label: `${this.platformName(account.platform)}: ${account.accountName || account.userName || account.accountId}`,
        value: account.id,
      }));
    },
    async mediaFileOptions(page) {
      const { files = [] } = await this.callTool({
        tool: "list_media",
        args: {
          page: page + 1,
          limit: PAGE_SIZE,
        },
      });
      return files.map((file) => ({
        label: file.originalName || file.filename || file.id,
        value: file.id,
      }));
    },
    async conversationOptions(page) {
      const { conversations = [] } = await this.callTool({
        tool: "list_conversations",
        args: {
          page: page + 1,
          limit: PAGE_SIZE,
          view: "all",
        },
      });
      return conversations.map((conversation) => {
        const who = conversation.contact?.name || "Unknown";
        const last = this.clip(conversation.lastMessage, 40);
        return {
          label: `${this.platformName(conversation.platform)}: ${who}${last
            ? ` – ${last}`
            : ""}`,
          value: conversation.id,
        };
      });
    },
  },
};
