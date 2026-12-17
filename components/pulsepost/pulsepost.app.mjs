import {
  axios, ConfigurationError,
} from "@pipedream/platform";
import constants from "./common/constants.mjs";
import utils from "./common/utils.mjs";

export default {
  type: "app",
  app: "pulsepost",
  propDefinitions: {
    channelIds: {
      type: "string[]",
      label: "Channels",
      description: "The connected PulsePost channels to post to. Use **List Channels** and read its `id` field, e.g. `[\"cmexample0000000000000000\"]`",
      async options() {
        const channels = await this.listChannels();
        return channels.map((channel) => ({
          label: `${channel.name} (${channel.provider})`,
          value: channel.id,
        }));
      },
    },
    channelId: {
      type: "string",
      label: "Channel",
      description: "Only include posts on this channel. Leave empty for all channels. Use **List Channels** and read its `id` field, e.g. `cmexample0000000000000000`",
      optional: true,
      async options() {
        const channels = await this.listChannels();
        return channels.map((channel) => ({
          label: `${channel.name} (${channel.provider})`,
          value: channel.id,
        }));
      },
    },
    state: {
      type: "string",
      label: "Status",
      description: "Only include posts in this status. Leave empty for any status. Example: `PUBLISHED`",
      optional: true,
      options: constants.POST_STATE_OPTIONS,
    },
  },
  methods: {
    _apiKey() {
      return String(this.$auth.api_key || "").trim();
    },
    _isV2() {
      return this._apiKey().startsWith(constants.V2_KEY_PREFIX);
    },
    _root() {
      const v2 = this._isV2();
      const custom = String(this.$auth.base_url || "").trim()
        .replace(/\/+$/, "");
      const useDefault = !custom || (v2 && custom === constants.DEFAULT_ROOT);
      const root = (useDefault
        ? (v2
          ? constants.DEFAULT_ROOT_V2
          : constants.DEFAULT_ROOT)
        : custom)
        .replace(/\/+$/, "")
        .replace(/\/api\/public\/v1$/i, "")
        .replace(/\/api\/v1$/i, "");
      let url;
      try {
        url = new URL(root);
      } catch (e) {
        throw new ConfigurationError("Base URL is not a valid address. Use https://nindzia.com");
      }
      const host = url.hostname.toLowerCase();
      if (url.protocol !== "https:" || !(host === "nindzia.com" || host.endsWith(".nindzia.com"))) {
        throw new ConfigurationError("Base URL must be an https://nindzia.com address, for example https://nindzia.com");
      }
      return root;
    },
    _baseUrl() {
      return `${this._root()}${this._isV2()
        ? "/api/v1"
        : "/api/public/v1"}`;
    },
    _headers() {
      return {
        Authorization: this._isV2()
          ? `Bearer ${this._apiKey()}`
          : this._apiKey(),
        Accept: "application/json",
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
    async listChannels(opts = {}) {
      if (this._isV2()) {
        const response = await this._makeRequest({
          path: "/channels",
          ...opts,
        });
        return (response?.channels || []).map((channel) => ({
          id: channel.id,
          name: channel.name || channel.username || channel.provider,
          provider: channel.provider,
          disabled: channel.status !== "ACTIVE",
          picture: channel.avatarUrl || null,
          profile: channel.profileUrl || null,
        }));
      }
      const response = await this._makeRequest({
        path: "/integrations",
        ...opts,
      });
      return (Array.isArray(response)
        ? response
        : []).map((channel) => ({
        id: channel.id,
        name: channel.name || channel.identifier,
        provider: channel.identifier,
        disabled: Boolean(channel.disabled),
        picture: channel.picture || null,
        profile: channel.profile || null,
      }));
    },
    async listPosts({
      startDate, endDate, ...opts
    }) {
      const params = this._isV2()
        ? {
          from: startDate,
          to: endDate,
        }
        : {
          startDate,
          endDate,
        };
      const response = await this._makeRequest({
        path: "/posts",
        params,
        ...opts,
      });
      return (response?.posts || []).map((post) => utils.normalizePost(post));
    },
    async uploadFromUrl({
      url, ...opts
    }) {
      if (this._isV2()) {
        const media = await this._makeRequest({
          method: "POST",
          path: "/media",
          data: {
            url,
          },
          ...opts,
        });
        return {
          id: media.id,
          path: media.url,
        };
      }
      return this._makeRequest({
        method: "POST",
        path: "/upload-from-url",
        data: {
          url,
        },
        ...opts,
      });
    },
    async createPost({
      $, channelIds, content, type, date, mediaUrls = [], comments = [], tags = [],
      settings = {}, shortLink = false,
    }) {
      if (this._isV2()) {
        if (tags.length) {
          throw new ConfigurationError("Tags are not supported with PulsePost v2 API keys (pp_...). Remove the tags or use a classic API key.");
        }
        if (shortLink) {
          throw new ConfigurationError("Shorten Links is not supported with PulsePost v2 API keys (pp_...). Turn it off or use a classic API key.");
        }
      }
      const channels = await this.listChannels({
        $,
      });
      const missing = channelIds.filter((id) => !channels.some((channel) => channel.id === id));
      if (missing.length) {
        throw new ConfigurationError(`Channel not found in this PulsePost workspace: ${missing.join(", ")}`);
      }
      const media = [];
      for (const url of mediaUrls) {
        media.push(await this.uploadFromUrl({
          $,
          url,
        }));
      }
      if (this._isV2()) {
        const overrides = Object.keys(settings).length
          ? Object.fromEntries(channelIds.map((id) => [
            id,
            {
              settings,
            },
          ]))
          : {};
        const response = await this._makeRequest({
          $,
          method: "POST",
          path: "/posts",
          data: {
            body: content,
            mediaIds: media.map((item) => item.id),
            thread: comments.map((text) => ({
              text,
              mediaIds: [],
            })),
            channelIds,
            overrides,
            scheduledAt: date,
            mode: type,
          },
        });
        return [
          response,
        ];
      }
      const value = [
        {
          content,
          image: media.map((item) => ({
            id: item.id,
            path: item.path,
          })),
        },
        ...comments.map((text) => ({
          content: text,
          image: [],
        })),
      ];
      const response = await this._makeRequest({
        $,
        method: "POST",
        path: "/posts",
        data: {
          type,
          shortLink,
          date,
          tags: tags.map((tag) => ({
            value: tag,
            label: tag,
          })),
          posts: channelIds.map((id) => ({
            integration: {
              id,
            },
            value,
            settings: {
              ...settings,
              __type: channels.find((channel) => channel.id === id).provider,
            },
          })),
        },
      });
      return Array.isArray(response)
        ? response
        : [
          response,
        ];
    },
    deletePost({
      postId, byGroup = false, ...opts
    }) {
      if (this._isV2() && byGroup) {
        throw new ConfigurationError("Group deletion is not supported with PulsePost v2 API keys (pp_...). Use ID Type `post` or a classic API key.");
      }
      const id = encodeURIComponent(postId);
      return this._makeRequest({
        method: "DELETE",
        path: !this._isV2() && byGroup
          ? `/posts/group/${id}`
          : `/posts/${id}`,
        ...opts,
      });
    },
  },
};
