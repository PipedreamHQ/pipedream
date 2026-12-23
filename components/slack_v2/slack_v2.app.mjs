import { WebClient } from "@slack/web-api";
import constants from "./common/constants.mjs";
import get from "lodash/get.js";
import fs from "fs";
import { Transform } from "stream";
import { pipeline } from "stream/promises";
import {
  ConfigurationError, axios,
} from "@pipedream/platform";

export default {
  type: "app",
  app: "slack_v2",
  propDefinitions: {
    user: {
      type: "string",
      label: "User",
      description: "The user's ID (e.g. `U1234567890`). Use **Find User by Email** to resolve an ID from an email address, or **List Users** to browse all users.",
    },
    group: {
      type: "string",
      label: "Group",
      description: "The ID of a multi-person direct message (group DM) conversation (e.g. `G1234567890`). Use **List Group Conversations** to find valid IDs.",
    },
    userGroup: {
      type: "string",
      label: "User Group",
      description: "The encoded ID of the User Group (e.g. `S1234567890`). Use **List User Group Options** to find valid IDs.",
    },
    reminder: {
      type: "string",
      label: "Reminder",
      description: "The encoded ID of the reminder (e.g. `Rm1234567890`). Use **List Reminder Options** to find valid IDs.",
    },
    conversation: {
      type: "string",
      label: "Channel",
      description: "**Prefer a channel ID** (e.g. `C1234567890`) — use **List Channels** to look it up; it resolves instantly. A channel NAME (e.g. `general` or `#general`) is also accepted: it is looked up among the channels you are a member of first, then the workspace's public channels. That lookup is slower than an ID and, on large workspaces, can be rate-limited or fail with a ConfigurationError if the channel isn't found within ~5,000 channels — pass the ID whenever you have it. Depending on the action, this may also accept a user ID (opens a direct message) or a group DM ID — use **Find User by Email** / **Find User by ID** to resolve a user ID, or **List Group Conversations** for group DM IDs.",
    },
    channelId: {
      type: "string",
      label: "Channel ID",
      description: "The channel's ID (e.g. `C1234567890`). Use **List Channels** to find valid IDs.",
    },
    team: {
      type: "string",
      label: "Team",
      description: "The encoded team ID (e.g. `T1234567890`). Only required when the connected token spans multiple teams (Enterprise Grid); omit otherwise. Use **List Teams** to find valid IDs.",
    },
    messageTs: {
      type: "string",
      label: "Message Timestamp",
      description: "Timestamp of a message. e.g. `1403051575.000407`.",
    },
    text: {
      type: "string",
      label: "Text",
      description: "Text of the message to send (see Slack's [formatting docs](https://api.slack.com/reference/surfaces/formatting)). This field is usually necessary, unless you're providing only attachments instead. To mention a user, use `<@U123>` with their user ID. Do NOT append a display name after a pipe: Slack renders `<@U123|Name>` as literal text, not a mention.",
    },
    topic: {
      type: "string",
      label: "Topic",
      description: "The new topic text to display in the channel header (e.g. `Q3 roadmap discussion`). Slack truncates topics longer than 250 characters.",
    },
    purpose: {
      type: "string",
      label: "Purpose",
      description: "The new purpose/description text for the channel, shown in the channel details panel (e.g. `Channel for engineering incident coordination`). Limited to 250 characters by Slack.",
    },
    query: {
      type: "string",
      label: "Query",
      description: "The search query. Supports Slack search modifiers, e.g. `from:@user`, `in:#channel`, `before:2025-01-01`, `has:link`. Combine terms and modifiers as needed, e.g. `budget in:#finance from:@jane`.",
    },
    file: {
      type: "string",
      label: "File ID",
      description: "The file's ID (e.g. `F1234567890`). Use **List Files** to find valid IDs.",
    },
    attachments: {
      type: "string",
      label: "Attachments",
      description: "A JSON-based array of structured attachments, presented as a URL-encoded string (e.g., `[{\"pretext\": \"pre-hello\", \"text\": \"text-world\"}]`).",
      optional: true,
    },
    unfurl_links: {
      type: "boolean",
      label: "Unfurl Links",
      description: "Default to `false`. Pass `true` to enable unfurling of links.",
      default: false,
      optional: true,
    },
    unfurl_media: {
      type: "boolean",
      label: "Unfurl Media",
      description: "Defaults to `false`. Pass `true` to enable unfurling of media content.",
      default: false,
      optional: true,
    },
    parse: {
      type: "string",
      label: "Parse",
      description: "Change how messages are treated. Defaults to none. By default, URLs will be hyperlinked. Set `parse` to `none` to remove the hyperlinks. The behavior of `parse` is different for text formatted with `mrkdwn`. By default, or when `parse` is set to `none`, `mrkdwn` formatting is implemented. To ignore `mrkdwn` formatting, set `parse` to full.",
      optional: true,
    },
    as_user: {
      type: "boolean",
      label: "Send as User",
      description: "Optionally pass `true` to post the message as the authenticated user, instead of as a bot. Defaults to `false`.",
      default: false,
      optional: true,
    },
    mrkdwn: {
      label: "Send text as Slack mrkdwn",
      type: "boolean",
      description: "`true` by default. Pass `false` to disable Slack markup parsing. [See docs here](https://api.slack.com/reference/surfaces/formatting)",
      default: true,
      optional: true,
    },
    post_at: {
      label: "Schedule message",
      description: "Messages can only be scheduled up to 120 days in advance, and cannot be scheduled for the past. The datetime should be in ISO 8601 format. (Example: `2014-01-01T00:00:00Z`)",
      type: "string",
      optional: true,
    },
    username: {
      type: "string",
      label: "Bot Username",
      description: "Optionally customize your bot's user name (e.g. `Vandelay Industries`; default is `Pipedream`). Applies only when the message is posted as the bot — i.e. the effective `Send as User` is `false`, which is the default for channel messages. When the effective `Send as User` is `true` (e.g. a direct message, which defaults to the authenticated user), this prop is invalid and the action raises a configuration error rather than silently ignoring it; set `Send as User` to `false` to post as the bot with a custom identity (e.g. to send a DM as the bot named `Vandelay Industries`).",
      optional: true,
    },
    blocks: {
      type: "string",
      label: "Blocks",
      description: "Enter an array of [structured blocks](https://app.slack.com/block-kit-builder) as a URL-encoded string. E.g., `[{ \"type\": \"section\", \"text\": { \"type\": \"mrkdwn\", \"text\": \"This is a mrkdwn section block :ghost: *this is bold*, and ~this is crossed out~, and <https://pipedream.com|this is a link>\" }}]`\n\n**Tip:** Construct your blocks in a code step, return them as an array, and then pass the return value to this step.",
      optional: true,
    },
    icon_emoji: {
      type: "string",
      label: "Icon (emoji)",
      description: "Optionally provide an emoji to use as the icon for this message, wrapped in colons (e.g. `:fire:`). Overrides `icon_url`. Applies only when the message is posted as the bot — i.e. the effective `Send as User` is `false`, which is the default for channel messages. When the effective `Send as User` is `true` (e.g. a direct message, which defaults to the authenticated user), this prop is invalid and the action raises a configuration error rather than silently ignoring it; set `Send as User` to `false` to post as the bot with a custom icon (e.g. to send a DM as the bot with a `:fire:` icon). Use **List Icon (emoji) Options** to look up valid emoji names for this workspace, including custom emoji.",
      optional: true,
    },
    content: {
      label: "File Path or URL",
      description: "The file to upload. Provide either a file URL or a path to a file in the `/tmp` directory (for example, `/tmp/myFile.txt`)",
      type: "string",
      format: "file-ref",
    },
    link_names: {
      type: "boolean",
      label: "Link Names",
      description: "If `true`, automatically converts plain-text `@name` and `#channel` mentions in `text` into linked Slack mentions. If `false` (default), mentions are left as plain text and won't notify or link. Has no effect when using `blocks`.",
      optional: true,
    },
    thread_broadcast: {
      type: "boolean",
      label: "Send Channel Message",
      description: "If `true`, posts in the thread and channel. Used in conjunction with `Message Timestamp` and indicates whether reply should be made visible to everyone in the channel. Defaults to `false`.",
      default: false,
      optional: true,
    },
    reply_channel: {
      label: "Reply Channel or Conversation ID",
      type: "string",
      description: "Provide the channel or conversation ID for the thread to reply to (e.g., if triggering on new Slack messages, enter `{{event.channel}}`). If the channel does not match the thread timestamp, a new message will be posted to this channel.",
      optional: true,
    },
    icon_url: {
      type: "string",
      label: "Icon (image URL)",
      description: "Optionally provide an image URL to use as the icon for this message (e.g. `https://example.com/avatar.png`). Applies only when the message is posted as the bot — i.e. the effective `Send as User` is `false`, which is the default for channel messages. When the effective `Send as User` is `true` (e.g. a direct message, which defaults to the authenticated user), this prop is invalid and the action raises a configuration error rather than silently ignoring it; set `Send as User` to `false` to post as the bot with a custom icon (e.g. to send a DM as the bot with the icon `https://example.com/avatar.png`).",
      optional: true,
    },
    initial_comment: {
      type: "string",
      label: "Initial Comment",
      description: "The message text introducing the file",
      optional: true,
    },
    email: {
      type: "string",
      label: "Email",
      description: "An email address belonging to a user in the workspace",
    },
    metadata_event_type: {
      type: "string",
      label: "Metadata Event Type",
      description: "The name of the metadata event. Example: `task_created`",
      optional: true,
    },
    metadata_event_payload: {
      type: "string",
      label: "Metadata Event Payload",
      description: "The payload of the metadata event. Must be a JSON string. Example: `{ \"id\": \"11223\", \"title\": \"Redesign Homepage\"}`",
      optional: true,
    },
    ignoreMyself: {
      type: "boolean",
      label: "Ignore myself",
      description: "Ignore messages from me",
      default: false,
    },
    keyword: {
      type: "string",
      label: "Keyword",
      description: "Keyword to monitor",
    },
    ignoreBot: {
      type: "boolean",
      label: "Ignore Bots",
      description: "Ignore messages from bots",
      default: false,
      optional: true,
    },
    resolveNames: {
      type: "boolean",
      label: "Resolve Names",
      description: "Instead of returning `channel`, `team`, and `user` as IDs, return their human-readable names.",
      default: false,
      optional: true,
    },
    pageSize: {
      type: "integer",
      label: "Page Size",
      description: "The number of results to include in a page. Default: 250",
      default: constants.LIMIT,
      optional: true,
    },
    numPages: {
      type: "integer",
      label: "Number of Pages",
      description: "The number of pages to retrieve. Default: 1",
      default: 1,
      optional: true,
    },
    cursor: {
      type: "string",
      label: "Cursor",
      description: "Resume from a previous call's `next_cursor` to fetch the following page.",
      optional: true,
    },
    addToChannel: {
      type: "boolean",
      label: "Add app to channel automatically?",
      description: "If `true`, the app will be added to the specified non-DM channel(s) automatically. If `false`, you must add the app to the channel manually. Defaults to `true`.",
      default: true,
    },
  },
  methods: {
    getChannelLabel(resource) {
      if (resource.user) {
        return `Direct Messaging with: @${resource.user.name}`;
      }

      const {
        is_private: isPrivate,
        name,
      } = resource.channel;

      return `${isPrivate && "Private" || "Public"} channel #${name}`;
    },
    mySlackId() {
      return this.$auth.oauth_uid;
    },
    getToken(opts = {}) {
      // Use bot token if asBot is true and available, otherwise use user token.
      const botToken = this.getBotToken();
      const userToken = this.$auth.oauth_access_token;
      return (opts.asBot && botToken)
        ? botToken
        : userToken;
    },
    getBotToken() {
      return this.$auth.bot_token;
    },
    async getChannelDisplayName(channel) {
      if (channel.user) {
        try {
          const { profile } = await this.getUserProfile({
            user: channel.user,
          });
          return `@${profile.real_name || profile?.real_name}`;
        } catch {
          return "user";
        }
      } else if (channel.is_mpim) {
        try {
          const { members } = await this.listChannelMembers({
            channel: channel.id,
          });
          const users = await Promise.all(members.map((m) => this.getUserProfile({
            user: m,
          })));
          const realNames = users.map((u) => u.profile?.real_name || u.real_name);
          return `Group Messaging with: ${realNames.join(", ")}`;
        } catch {
          return `Group Messaging with: ${channel.purpose.value}`;
        }
      }
      return `#${channel?.name}`;
    },
    /**
     * Returns a Slack Web Client object authenticated with the user's access
     * token
     */
    sdk(opts = {}) {
      return new WebClient(this.getToken(opts), {
        rejectRateLimitedCalls: true,
        retryConfig: {
          ...constants.WEB_CLIENT_RETRY_CONFIG,
        },
        slackApiUrl: this.$auth.base_url,
      });
    },
    async makeRequest({
      method = "", throwRateLimitError = false, asBot, as_user, ...args
    } = {}) {
      // Passing as_user as false with a v2 user token lacking the deprecated
      // `chat:write:bot` scope results in an error. If as_user is false and a
      // bot token is available, use the bot token and omit as_user. Otherwise,
      // pass as_user through.
      if (as_user === false && Boolean(this.getBotToken())) {
        asBot = true;
      } else {
        args.as_user = as_user;
      }

      const props = method.split(".");
      const sdk = props.reduce((reduction, prop) =>
        reduction[prop], this.sdk({
        asBot,
      }));

      let response;
      try {
        response = await this._withRetries(() => sdk(args), throwRateLimitError);
      } catch (error) {
        if ([
          "not_in_channel",
          "channel_not_found",
        ].some((errorType) => `${error}`.includes(errorType)) && asBot) {
          const followUp = method.startsWith("chat.")
            ? "Ensure the bot is a member of the channel, or set the **Send as User** option to true to act on behalf of the authenticated user."
            : "Ensure the bot is a member of the channel.";
          throw new ConfigurationError(`${error}\n${followUp}`);
        }
        throw error;
      }

      if (!response.ok) {
        throw response.error;
      }
      return response;
    },
    async _withRetries(apiCall, throwRateLimitError = false) {
      let waitedSeconds = 0;
      for (let attempt = 0; ; attempt++) {
        try {
          return await apiCall();
        } catch (error) {
          const waitSeconds = Math.max(get(error, "retryAfter") || 0, 1);
          if (
            get(error, "code") !== constants.RATE_LIMITED_ERROR_CODE
            || throwRateLimitError
            || attempt >= constants.RATE_LIMIT_MAX_RETRIES
            || waitedSeconds + waitSeconds > constants.RATE_LIMIT_WAIT_BUDGET_SECONDS
          ) {
            throw error;
          }
          console.log(`Rate limit exceeded. Will retry in ${waitSeconds} seconds`);
          await new Promise((resolve) => setTimeout(resolve, waitSeconds * 1000));
          waitedSeconds += waitSeconds;
        }
      }
    },
    // Resolves user names by scanning `users.list`, capped at
    // MAX_NAME_LOOKUP_PAGES pages per call: some ids may be unresolvable
    // (e.g. external Slack Connect users), so callers must handle missing
    // entries in the result.
    async userNameLookup(ids = [], throwRateLimitError = true, args = {}) {
      let cursor;
      let pages = 0;
      const userNames = {};
      do {
        const {
          members: users,
          response_metadata: { next_cursor: nextCursor },
        } = await this.usersList({
          limit: constants.LIMIT,
          cursor,
          throwRateLimitError,
          ...args,
        });

        for (const user of users) {
          if (ids.includes(user.id)) {
            userNames[user.id] = user.name;
          }
        }

        cursor = nextCursor;
      } while (cursor
        && ++pages < constants.MAX_NAME_LOOKUP_PAGES
        && Object.keys(userNames).length < ids.length);
      return userNames;
    },
    async maybeAddAppToChannels(channelIds = []) {
      if (!this.getBotToken()) {
        console.log("Skipping adding app to channels: bot unavailable.");
        return;
      }
      try {
        const {
          bot_id, user_id,
        } = await this.authTest({
          asBot: true,
        });
        if (!bot_id) {
          console.log("Skipping adding app to channels: bot not found.");
          return;
        }
        for (const channel of channelIds) {
          try {
            // Note: Trying to add the app to DM or group DM channels results in
            // the error: method_not_supported_for_channel_type
            await this.inviteToConversation({
              channel,
              users: user_id,
            });
          } catch (error) {
            console.log(`Unable to add app to channel ${channel}: ${error}`);
          }
        }
      } catch (error) {
        console.log(`Unable to add app to channels: ${error}`);
      }
    },
    /**
     * Checks authentication & identity.
     * @param {*} args Arguments object
     * @returns Promise
     */
    authTest(args = {}) {
      return this.makeRequest({
        method: "auth.test",
        ...args,
      });
    },
    /**
     * Lists all reminders created by or for a given user.
     * @param {*} args Arguments object
     * @param {string} [args.team_id] Encoded team id, required if org token is passed.
     * E.g. `T1234567890`
     * @returns Promise
     */
    remindersList(args = {}) {
      return this.makeRequest({
        method: "reminders.list",
        ...args,
      });
    },
    /**
     * List all User Groups for a team
     * @param {*} args
     * @returns Promise
     */
    usergroupsList(args = {}) {
      return this.makeRequest({
        method: "usergroups.list",
        ...args,
      });
    },
    authTeamsList(args = {}) {
      args.limit ||= constants.LIMIT;
      return this.makeRequest({
        method: "auth.teams.list",
        ...args,
      });
    },
    /**
     * List conversations the calling user may access.
     * Bot Scopes: `channels:read` `groups:read` `im:read` `mpim:read`
     * @param {UsersConversationsArguments}       args Arguments object
     * @param {string}  [args.cursor] Pagination value e.g. (`dXNlcjpVMDYxTkZUVDI=`)
     * @param {boolean} [args.exclude_archived] Set to `true` to exclude archived channels
     * from the list. Defaults to `false`
     * @param {number}  [args.limit] Pagination value. Defaults to `250`
     * @param {string}  [args.team_id] Encoded team id to list users in,
     * required if org token is used
     * @param {string}  [args.types] Mix and match channel types by providing a
     * comma-separated list of any combination of `public_channel`, `private_channel`, `mpim`, `im`
     * Defaults to `public_channel`. E.g. `im,mpim`
     * @param {string}  [args.user] Browse conversations by a specific
     * user ID's membership. Non-public channels are restricted to those where the calling user
     * shares membership. E.g `W0B2345D`
     * @returns Promise
     */
    usersConversations(args = {}) {
      args.limit ||= constants.LIMIT;
      return this.makeRequest({
        method: "users.conversations",
        user: this.$auth.oauth_uid,
        ...args,
      });
    },
    /**
     * Lists all users in a Slack team.
     * Bot Scopes: `users:read`
     * @param {UsersListArguments}  args Arguments object
     * @param {string}  [args.cursor] Pagination value e.g. (`dXNlcjpVMDYxTkZUVDI=`)
     * @param {boolean} [args.include_locale] Set this to `true` to receive the locale
     * for users. Defaults to `false`
     * @param {number}  [args.limit] The maximum number of items to return. Defaults to `250`
     * @param {string}  [args.team_id] Encoded team id to list users in,
     * required if org token is used
     * @returns Promise
     */
    usersList(args = {}) {
      args.limit ||= constants.LIMIT;
      return this.makeRequest({
        method: "users.list",
        ...args,
      });
    },
    /**
     * Lists all channels in a Slack team.
     * Bot Scopes: `channels:read` `groups:read` `im:read` `mpim:read`
     * @param {ConversationsListArguments} args Arguments object
     * @param {string}  [args.cursor] Pagination value e.g. (`dXNlcjpVMDYxTkZUVDI=`)
     * @param {boolean} [args.exclude_archived] Set to `true` to exclude archived channels
     * from the list. Defaults to `false`
     * @param {number}  [args.limit] pagination value. Defaults to `250`
     * @param {string}  [args.team_id] encoded team id to list users in,
     * required if org token is used
     * @param {string}  [args.types] Mix and match channel types by providing a
     * comma-separated list of any combination of `public_channel`, `private_channel`, `mpim`, `im`
     * Defaults to `public_channel`. E.g. `im,mpim`
     * @returns Promise
     */
    conversationsList(args = {}) {
      args.limit ||= constants.LIMIT;
      return this.makeRequest({
        method: "conversations.list",
        ...args,
      });
    },
    /**
     * Fetches a conversation's history of messages and events.
     * Bot Scopes: `channels:history` `groups:history` `im:history` `mpim:history`
     * @param {ConversationsHistoryArguments} args Arguments object
     * @param {string}  args.channel Conversation ID to fetch history for. E.g. `C1234567890`
     * @param {string}  [args.cursor] Pagination value e.g. (`dXNlcjpVMDYxTkZUVDI=`)
     * @param {boolean} [args.include_all_metadata]
     * @param {boolean} [args.inclusive]
     * @param {string}  [args.latest]
     * @param {number}  [args.limit]
     * @param {string}  [args.oldest]
     * @returns Promise
     */
    conversationsHistory(args = {}) {
      args.limit ||= constants.LIMIT;
      return this.makeRequest({
        method: "conversations.history",
        ...args,
      });
    },
    /**
     * Retrieve information about a conversation.
     * Bot Scopes: `channels:read` `groups:read` `im:read` `mpim:read`
     * @param {ConversationsInfoArguments} args Arguments object
     * @param {string}  args.channel Conversation ID to learn more about. E.g. `C1234567890`
     * @param {boolean} [args.include_locale] Set this to `true` to receive the locale
     * for users. Defaults to `false`
     * @param {boolean} [args.include_num_members] Set to true to include the
     * member count for the specified conversation. Defaults to `false`
     * @returns Promise
     */
    conversationsInfo(args = {}) {
      return this.makeRequest({
        method: "conversations.info",
        ...args,
      });
    },
    /**
     * Retrieve information about a conversation.
     * Bot Scopes: `users:read`
     * @param {UsersInfoArguments}       args arguments object
     * @param {string}  args.user User to get info on. E.g. `W1234567890`
     * @param {boolean} [args.include_locale] Set this to true to receive the locale
     * for this user. Defaults to `false`
     * @returns Promise
     */
    usersInfo(args = {}) {
      return this.makeRequest({
        method: "users.info",
        ...args,
      });
    },
    /**
     * Searches for messages matching a query.
     * User Scopes: `search:read`
     * @param {SearchMessagesArguments} args Arguments object
     * @param {string}  args.query Search query
     * @param {number}  [args.count] Number of items to return per page. Default `250`
     * @param {string}  [args.cursor] Use this when getting results with cursormark
     * pagination. For first call send `*` for subsequent calls, send the value of
     * `next_cursor` returned in the previous call's results
     * @param {boolean} [args.highlight]
     * @param {number}  [args.page]
     * @param {string}  [args.sort]
     * @param {string}  [args.sort_dir]
     * @param {string}  [args.team_id] Encoded team id to search in,
     * required if org token is used. E.g. `T1234567890`
     * @returns Promise
     */
    searchMessages(args = {}) {
      args.count ||= constants.LIMIT;
      return this.makeRequest({
        method: "search.messages",
        ...args,
      });
    },
    assistantSearch(args = {}) {
      args.count ||= constants.LIMIT;
      // apiCall bypasses makeRequest, so wrap it explicitly.
      return this._withRetries(() => this.sdk().apiCall("assistant.search.context", {
        ...args,
      }));
    },
    /**
     * Lists reactions made by a user.
     * User Scopes: `reactions:read`
     * Bot Scopes: `reactions:read`
     * @param {ReactionsListArguments} args Arguments object
     * @param {number}  [args.count] Number of items to return per page. Default `100`
     * @param {string}  [args.cursor] Parameter for pagination. Set cursor equal to the
     * `next_cursor` attribute returned by the previous request's response_metadata.
     * This parameter is optional, but pagination is mandatory: the default value simply
     * fetches the first "page" of the collection.
     * @param {boolean} [args.full] If true always return the complete reaction list.
     * @param {number}  [args.limit] The maximum number of items to return.
     * Fewer than the requested number of items may be returned, even if the end of the
     * list hasn't been reached.
     * @param {number}  [args.page] Page number of results to return. Defaults to `1`.
     * @param {string}  [args.team_id] Encoded team id to list reactions in,
     * required if org token is used
     * @param {string}  [args.user] Show reactions made by this user. Defaults to the authed user.
     * @returns Promise
     */
    reactionsList(args = {}) {
      args.limit ||= constants.LIMIT;
      return this.makeRequest({
        method: "reactions.list",
        ...args,
      });
    },
    async getCustomEmojis(args = {}) {
      const resp = await this.sdk().emoji.list({
        include_categories: true,
        limit: constants.LIMIT,
        ...args,
      });

      const emojis = Object.keys(resp.emoji);
      for (const category of resp.categories) {
        emojis.push(...category.emoji_names);
      }
      return emojis;
    },
    listEmojis(args = {}) {
      return this.makeRequest({
        method: "emoji.list",
        ...args,
      });
    },
    listChannelMembers(args = {}) {
      args.limit ||= constants.LIMIT;
      return this.makeRequest({
        method: "conversations.members",
        ...args,
      });
    },
    async listFiles(args = {}) {
      args.count ||= constants.LIMIT;
      const {
        response, asBot,
      } = await this.makeFilesReadRequest({
        method: "files.list",
        ...args,
      });
      // files.list returns no files, not an error, for channels the user can't see
      if (asBot
        || !args.channel
        || args.page > 1
        || response.files?.length
        || await this._userCanSeeChannel(args.channel)) {
        return response;
      }
      const notVisibleError = new ConfigurationError(`Channel "${args.channel}" was not found, or neither the connected user nor the bot is a member of it.`);
      if (!this.getBotToken()) {
        throw notVisibleError;
      }
      return this.makeRequest({
        method: "files.list",
        ...args,
        asBot: true,
      }).catch((error) => {
        if (constants.FILES_READ_BOT_FALLBACK_ERRORS.some((code) => `${error}`.includes(code))) {
          throw notVisibleError;
        }
        throw error;
      });
    },
    async _userCanSeeChannel(channel) {
      try {
        await this.conversationsInfo({
          channel,
        });
        return true;
      } catch (error) {
        if (error?.data?.error === "channel_not_found") {
          return false;
        }
        throw error;
      }
    },
    listGroupMembers(args = {}) {
      args.limit ||= constants.LIMIT;
      return this.makeRequest({
        method: "usergroups.users.list",
        ...args,
      });
    },
    async getFileInfo(args = {}) {
      const { response } = await this.makeFilesReadRequest({
        method: "files.info",
        ...args,
      });
      return response;
    },
    // User token first, so files in private channels the bot hasn't joined resolve
    async makeFilesReadRequest(args = {}) {
      let userError;
      try {
        const response = await this.makeRequest({
          ...args,
          asBot: false,
        });
        return {
          response,
          asBot: false,
        };
      } catch (error) {
        if (!this.getBotToken()
          || !constants.FILES_READ_BOT_FALLBACK_ERRORS.includes(error?.data?.error)) {
          throw error;
        }
        userError = error;
      }
      try {
        const response = await this.makeRequest({
          ...args,
          asBot: true,
        });
        return {
          response,
          asBot: true,
        };
      } catch (error) {
        // Only an access failure from the bot means reconnecting could help;
        // transient errors (rate limit, network) are surfaced as-is.
        const botAccessFailed = [
          ...constants.FILES_READ_BOT_FALLBACK_ERRORS,
          // canvases the bot can't open
          "not_visible",
        ]
          .some((code) => `${error?.data?.error ?? error}`.includes(code));
        if (userError.data.error === "missing_scope") {
          if (!botAccessFailed) {
            throw error;
          }
          throw new ConfigurationError("Your Slack connection is missing the `files:read` scope, and the bot could not access this file either. Reconnect your Slack account to grant `files:read`. (missing_scope)");
        }
        throw userError;
      }
    },
    _assertSlackFileUrl(url) {
      let parsed;
      try {
        parsed = new URL(url);
      } catch (e) {
        throw new ConfigurationError("Refusing to download: the file URL is not a valid URL.");
      }
      const host = parsed.hostname.toLowerCase();
      const isSlackHost = constants.SLACK_FILE_HOST_DOMAINS
        .some((domain) => host === domain || host.endsWith(`.${domain}`));
      if (parsed.protocol !== "https:" || !isSlackHost) {
        throw new ConfigurationError(`Refusing to download from "${parsed.protocol}//${parsed.host}": the Slack token is only sent to Slack-hosted file URLs (https on slack.com or slack-gov.com).`);
      }
    },
    _makeDownloadRequest({
      $, url, asBot,
    }) {
      this._assertSlackFileUrl(url);
      return axios($, {
        url,
        headers: {
          Authorization: `Bearer ${this.getToken({
            asBot,
          })}`,
        },
        responseType: constants.STREAM_RESPONSE_TYPE,
        // Slack redirects unauthorized downloads to its sign-in page
        maxRedirects: 0,
      }).catch((error) => {
        const status = error?.response?.status;
        if (status >= 300 && status < 400) {
          throw new Error(`Slack redirected the download to its sign-in page (HTTP ${status}): the connected account's ${asBot
            ? "bot"
            : "user"} token can't access this file's content.`);
        }
        throw error;
      });
    },
    async downloadFileContent({
      $, url, asBot, filepath,
    }) {
      const contentStream = await this._makeDownloadRequest({
        $,
        url,
        asBot,
      });
      let bytesWritten = 0;
      const enforceSizeLimit = new Transform({
        transform(chunk, encoding, callback) {
          bytesWritten += chunk.length;
          if (bytesWritten > constants.MAX_DOWNLOAD_SIZE_BYTES) {
            callback(new Error(`File exceeds the ${constants.MAX_DOWNLOAD_SIZE_BYTES}-byte (2GB) /tmp disk limit for this execution.`));
            return;
          }
          callback(null, chunk);
        },
      });
      try {
        await pipeline(contentStream, enforceSizeLimit, fs.createWriteStream(filepath));
      } catch (error) {
        await fs.promises.rm(filepath, {
          force: true,
        }).catch(() => {});
        throw error;
      }
      return bytesWritten;
    },
    getUserProfile(args = {}) {
      return this.makeRequest({
        method: "users.profile.get",
        ...args,
      });
    },
    getBotInfo(args = {}) {
      return this.makeRequest({
        method: "bots.info",
        ...args,
      });
    },
    getTeamInfo(args = {}) {
      return this.makeRequest({
        method: "team.info",
        ...args,
      });
    },
    getConversationReplies(args = {}) {
      return this.makeRequest({
        method: "conversations.replies",
        ...args,
      });
    },
    addReactions(args = {}) {
      return this.makeRequest({
        method: "reactions.add",
        ...args,
      });
    },
    postChatMessage(args = {}) {
      return this.makeRequest({
        method: "chat.postMessage",
        ...args,
      });
    },
    archiveConversations(args = {}) {
      return this.makeRequest({
        method: "conversations.archive",
        ...args,
      });
    },
    scheduleMessage(args = {}) {
      return this.makeRequest({
        method: "chat.scheduleMessage",
        ...args,
      });
    },
    createConversations(args = {}) {
      return this.makeRequest({
        method: "conversations.create",
        ...args,
      });
    },
    openConversation(args = {}) {
      return this.makeRequest({
        method: "conversations.open",
        ...args,
      });
    },
    inviteToConversation(args = {}) {
      return this.makeRequest({
        method: "conversations.invite",
        ...args,
      });
    },
    kickUserFromConversation(args = {}) {
      return this.makeRequest({
        method: "conversations.kick",
        ...args,
      });
    },
    leaveConversation(args = {}) {
      return this.makeRequest({
        method: "conversations.leave",
        ...args,
      });
    },
    addReminders(args = {}) {
      return this.makeRequest({
        method: "reminders.add",
        ...args,
      });
    },
    deleteFiles(args = {}) {
      return this.makeRequest({
        method: "files.delete",
        ...args,
      });
    },
    deleteMessage(args = {}) {
      return this.makeRequest({
        method: "chat.delete",
        ...args,
      });
    },
    lookupUserByEmail(args = {}) {
      return this.makeRequest({
        method: "users.lookupByEmail",
        ...args,
      });
    },
    setChannelDescription(args = {}) {
      return this.makeRequest({
        method: "conversations.setPurpose",
        ...args,
      });
    },
    setChannelTopic(args = {}) {
      return this.makeRequest({
        method: "conversations.setTopic",
        ...args,
      });
    },
    updateProfile(args = {}) {
      return this.makeRequest({
        method: "users.profile.set",
        ...args,
      });
    },
    updateGroupMembers(args = {}) {
      return this.makeRequest({
        method: "usergroups.users.update",
        ...args,
      });
    },
    updateMessage(args = {}) {
      return this.makeRequest({
        method: "chat.update",
        ...args,
      });
    },
    getUploadUrl(args = {}) {
      return this.makeRequest({
        method: "files.getUploadURLExternal",
        ...args,
      });
    },
    completeUpload(args = {}) {
      return this.makeRequest({
        method: "files.completeUploadExternal",
        ...args,
      });
    },
    /**
     * Strips a leading "#" from a channel name. Use for Slack API methods
     * that accept channel names directly (e.g. chat.postMessage, chat.update).
     * @param {string} input - Channel ID or channel name (with or without #)
     * @returns {string} The input with any leading # removed
     */
    normalizeChannel(input) {
      return input.replace(/^#/, "");
    },
    /**
     * Accept a user ID, an email, or a display/real name and return the user ID.
     * Agents naturally pass whatever identifier the user said — an email in
     * "invite dylan@pipedream.com" — and the raw API answers `user_not_found`,
     * which reads as a broken tool rather than a wrong-shaped argument.
     */
    async resolveUserId(input) {
      if (/^[UW][A-Z0-9]{6,}$/i.test(input)) return input;
      if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input)) {
        const { user } = await this.makeRequest({
          method: "users.lookupByEmail",
          email: input,
        });
        return user.id;
      }
      const name = input.replace(/^@/, "").toLowerCase();
      const matches = [];
      let cursor;
      do {
        const {
          members, response_metadata: metadata,
        } = await this.makeRequest({
          method: "users.list",
          limit: 200,
          cursor,
        });
        for (const member of members) {
          const isMatch = [
            member.name,
            member.real_name,
            member.profile?.display_name,
          ].filter(Boolean).some((n) => String(n).toLowerCase() === name);
          if (isMatch) matches.push(member);
        }
        cursor = metadata?.next_cursor;
      } while (cursor);
      if (matches.length === 1) return matches[0].id;
      if (matches.length > 1) {
        throw new ConfigurationError(`Multiple users match "${input}". Provide a user ID or an email address instead.`);
      }
      throw new ConfigurationError(`User "${input}" not found. Provide a user ID, an email address, or an exact display name.`);
    },
    /**
     * Resolve one OR MORE user identifiers to the comma-separated `users` string Slack's
     * conversations.* methods accept.
     *
     * The list form has to keep working: `users` is documented as comma-separated, the prop
     * is a plain string, and callers that predate resolveUserId() pass "U123,U456" straight
     * through. Resolving the whole string as a single identifier would send it to an
     * exhaustive users.list scan that cannot match, then throw.
     *
     * @param {string|string[]} input - id / email / display name, or a comma-separated list
     *   or array of them
     * @returns {Promise<string>} Comma-separated user IDs
     */
    async resolveUserIds(input) {
      const raw = Array.isArray(input)
        ? input
        : String(input).split(",");
      const tokens = raw
        .map((t) => String(t).trim())
        .filter(Boolean);
      const ids = [];
      for (const token of tokens) {
        ids.push(await this.resolveUserId(token));
      }
      return ids.join(",");
    },
    /**
     * Pages through a channel-listing method looking for a channel named `name`.
     * Capped at MAX_CHANNEL_RESOLVE_PAGES pages: an unmatched name (typo, wrong
     * workspace) would otherwise force a full scan every time, which on a large
     * workspace can alone exhaust the method's rate limit.
     *
     * @param {Function} list - Listing method, e.g. usersConversations or conversationsList
     * @param {string} name - Lowercased channel name without a leading `#`
     * @param {object} args - Extra arguments for `list` (e.g. `types`)
     * @returns {Promise<{ id: string|null, capped: boolean }>} The matching channel ID
     * (or null), and whether the scan stopped at the page cap with more pages left
     */
    async _findChannelIdByName(list, name, args = {}) {
      let cursor;
      let pages = 0;
      do {
        // Fail fast on a 429; a wait per page stalls the whole scan.
        const {
          channels, response_metadata: { next_cursor: nextCursor },
        } = await list({
          ...args,
          limit: 999,
          cursor,
          exclude_archived: true,
          throwRateLimitError: true,
        });
        const match = channels.find((c) => c.name === name);
        if (match) {
          return {
            id: match.id,
            capped: false,
          };
        }
        cursor = nextCursor;
      } while (cursor && ++pages < constants.MAX_CHANNEL_RESOLVE_PAGES);
      return {
        id: null,
        capped: Boolean(cursor),
      };
    },
    /**
     * Resolves a channel name (e.g. "general", "#general") to its ID.
     * If the input already looks like an ID (starts with C/D/G/U + 8+ alphanums),
     * returns it as-is.
     *
     * Slack has no lookup-by-name endpoint, so a name is matched by listing channels.
     * The authenticated user's own channels are searched first (users.conversations) —
     * usually a small fraction of a large workspace, and where the named channel almost
     * always is — and only then the workspace's public channels (conversations.list).
     *
     * Note: chat.postMessage and chat.update accept channel names directly —
     * use normalizeChannel() instead for those methods.
     *
     * @param {string} input - Channel ID or channel name
     * @returns {Promise<string>} The resolved channel ID
     */
    async resolveChannelId(input) {
      // Slack ids are UPPERCASE-only (e.g. `C0123ABCD`, `U0123ABCD`). Match case-sensitively:
      // channel names are lowercased by Slack, so a `/i` match would misclassify an all-alnum
      // name like `welcomeaboard` or `developers` (no hyphen, 9+ chars) as an id.
      // Channel, private-group, and DM ids are already conversation ids — pass through.
      if (/^[CDG][A-Z0-9]{8,}$/.test(input)) return input;
      // A user id is NOT a conversation id — conversations.* answers `channel_not_found`
      // for it. Open (idempotently) the DM with that user and use the returned IM channel.
      // This is the read-side counterpart to chat.postMessage accepting a user id: an agent
      // asked to read "my DMs" resolves its own user id and passes it here, and history,
      // thread replies, and reactions now accept it the way posting already does.
      if (/^[UW][A-Z0-9]{8,}$/.test(input)) {
        const { channel } = await this.openConversation({
          users: input,
        });
        return channel.id;
      }
      const name = input.replace(/^#/, "").toLowerCase();

      // Pass 1: channels the authenticated user is a member of, public and private.
      const member = await this._findChannelIdByName(
        (args) => this.usersConversations(args),
        name,
        {
          types: "public_channel,private_channel",
        },
      );
      if (member.id) return member.id;

      // Pass 2: public channels the user hasn't joined. Private channels are skipped —
      // conversations.list only returns private channels the caller is a member of,
      // and pass 1 already covered those.
      const workspace = await this._findChannelIdByName(
        (args) => this.conversationsList(args),
        name,
        {
          types: "public_channel",
        },
      );
      if (workspace.id) return workspace.id;

      throw new ConfigurationError(
        `Channel "${input}" not found${member.capped || workspace.capped
          ? ` after scanning ${constants.MAX_CHANNEL_RESOLVE_PAGES * 999}+ channels (this workspace may have more)`
          : ""
        }. Provide a valid channel ID instead — use List Channels to look it up.`,
      );
    },
  },
};
