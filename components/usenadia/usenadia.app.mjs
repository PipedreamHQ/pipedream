import { axios } from "@pipedream/platform";

const DAY_MS = 24 * 60 * 60 * 1000;

// Google Business Profile channels are listed by the API but cannot be used
// through it: they are left out of every list here.
const CLOSED_IDENTIFIERS = [
  "gmb",
];

export default {
  type: "app",
  app: "usenadia",
  propDefinitions: {
    workspaceId: {
      type: "string",
      label: "Workspace",
      description: "Only use the channels of this workspace",
      optional: true,
      async options() {
        const workspaces = await this.listWorkspaces();
        return (workspaces || []).map(({
          id: value, name: label,
        }) => ({
          label,
          value,
        }));
      },
    },
    channelId: {
      type: "string",
      label: "Channel",
      description: "The connected social channel",
      async options({ workspaceId }) {
        const channels = await this.listUsableChannels({
          workspaceId,
        });
        return channels
          .filter((channel) => !channel.disabled)
          .map((channel) => ({
            label: channel.workspace?.name
              ? `${channel.name} (${channel.identifier}) - ${channel.workspace.name}`
              : `${channel.name} (${channel.identifier})`,
            value: channel.id,
          }));
      },
    },
    postId: {
      type: "string",
      label: "Post",
      description: "A post published in the last 90 days",
      async options({ channelId }) {
        const end = new Date();
        const start = new Date(end.getTime() - 90 * DAY_MS);
        const { posts = [] } = await this.listPosts({
          params: {
            startDate: start.toISOString(),
            endDate: end.toISOString(),
            integration: channelId || undefined,
          },
        });
        return posts
          .filter((post) => post.state === "PUBLISHED")
          .sort((a, b) => Date.parse(b.publishDate) - Date.parse(a.publishDate))
          .map((post) => ({
            label: this.postLabel(post),
            value: post.id,
          }));
      },
    },
    days: {
      type: "integer",
      label: "Days",
      description: "How many days to look back, for example `7`, `30` or `90`",
      default: 30,
      min: 1,
      optional: true,
    },
  },
  methods: {
    /**
     * @returns {string} The base URL of the UseNadia public API
     */
    _baseUrl() {
      return "https://app.usenadia.com/api/public/v1";
    },
    /**
     * @param {object} [headers] - Extra headers
     * @returns {object} The headers of a request, the API key included
     */
    _headers(headers = {}) {
      return {
        // The API key goes as it is, without a `Bearer` prefix.
        Authorization: this.$auth.api_key,
        ...headers,
      };
    },
    /**
     * Makes an authenticated request to the UseNadia public API.
     * @param {object} opts - Request options
     * @param {object} [opts.$=this] - The Pipedream step context
     * @param {string} opts.path - API path, relative to the base URL (e.g. `/posts`)
     * @param {object} [opts.headers] - Extra headers
     * @returns {Promise<*>} The response body
     */
    _makeRequest({
      $ = this, path, headers, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(headers),
        ...opts,
      });
    },
    /**
     * @param {object} [opts] - Request options
     * @returns {Promise<Array>} The workspaces of the organization
     */
    listWorkspaces(opts = {}) {
      return this._makeRequest({
        path: "/workspaces",
        ...opts,
      });
    },
    /**
     * @param {object} [opts] - Request options (`params.workspace` filters by workspace)
     * @returns {Promise<Array>} The connected channels
     */
    listChannels(opts = {}) {
      return this._makeRequest({
        path: "/integrations",
        ...opts,
      });
    },
    /**
     * The channels that can be used through the API.
     * @param {object} opts - Request options
     * @param {string} [opts.workspaceId] - Only the channels of this workspace
     * @returns {Promise<Array>} The channels
     */
    async listUsableChannels({
      workspaceId, ...opts
    } = {}) {
      const channels = await this.listChannels({
        ...opts,
        params: workspaceId
          ? {
            workspace: workspaceId,
          }
          : undefined,
      });
      return (channels || []).filter((channel) =>
        !CLOSED_IDENTIFIERS.includes(channel.identifier));
    },
    /**
     * @param {object} opts - Request options (`params.startDate` and `params.endDate` are required)
     * @returns {Promise<object>} `{ posts }`, the posts of the date range
     */
    listPosts(opts = {}) {
      return this._makeRequest({
        path: "/posts",
        ...opts,
      });
    },
    /**
     * @param {object} opts - Request options, `data` being the post request
     * @returns {Promise<Array>} One entry per post created
     */
    createPost(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/posts",
        ...opts,
      });
    },
    /**
     * @param {object} opts - Request options
     * @param {string} opts.channelId - The channel
     * @returns {Promise<object>} `{ date }`, the next free slot in UTC
     */
    findFreeSlot({
      channelId, ...opts
    }) {
      return this._makeRequest({
        path: `/find-slot/${encodeURIComponent(channelId)}`,
        ...opts,
      });
    },
    /**
     * @param {object} opts - Request options
     * @param {string} opts.channelId - The channel
     * @returns {Promise<Array>} The live account metrics
     */
    getChannelAnalytics({
      channelId, ...opts
    }) {
      return this._makeRequest({
        path: `/analytics/${encodeURIComponent(channelId)}`,
        ...opts,
      });
    },
    /**
     * @param {object} opts - Request options
     * @param {string} opts.postId - The post
     * @returns {Promise<Array|object>} The live metrics of the post
     */
    getPostAnalytics({
      postId, ...opts
    }) {
      return this._makeRequest({
        path: `/analytics/post/${encodeURIComponent(postId)}`,
        ...opts,
      });
    },
    /**
     * @param {object} opts - Request options, `data` being a multipart form with a `file` field
     * @returns {Promise<object>} The media row (`id`, `path`…)
     */
    uploadFile(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/upload",
        ...opts,
      });
    },
    /**
     * @param {object} opts - Request options, `data.url` being the file URL
     * @returns {Promise<object>} The media row, or an import still running (`202`)
     */
    uploadFromUrl(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/upload-from-url",
        ...opts,
      });
    },
    /**
     * @param {object} opts - Request options
     * @param {string} opts.importId - The import, as answered by `uploadFromUrl`
     * @returns {Promise<object>} The import (`status`, `media`, `error`)
     */
    getUploadFromUrl({
      importId, ...opts
    }) {
      return this._makeRequest({
        path: `/upload-from-url/${encodeURIComponent(importId)}`,
        ...opts,
      });
    },
    /**
     * Imports a file from a public URL into the media library. An import not
     * done within 25 seconds is answered as running: it is read again every
     * 3 seconds until it ends or `maxWaitSeconds` have passed.
     * @param {object} opts - Options
     * @param {object} [opts.$=this] - The Pipedream step context
     * @param {string} opts.url - Public URL of the file
     * @param {number} [opts.maxWaitSeconds=300] - How long to wait for a long import
     * @returns {Promise<object>} The media row, or the import if it is still running
     */
    async importMediaFromUrl({
      $ = this, url, maxWaitSeconds = 300,
    }) {
      let current = await this.uploadFromUrl({
        $,
        data: {
          url,
        },
      });
      const deadline = Date.now() + maxWaitSeconds * 1000;
      while (this.isRunningImport(current) && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
        current = await this.getUploadFromUrl({
          $,
          importId: current.id,
        });
      }
      if (!this.isImport(current)) {
        return current;
      }
      if (current.status === "done" && current.media) {
        return current.media;
      }
      if (current.status === "failed") {
        throw new Error(`UseNadia could not import ${url}: ${current.error?.msg || "the import failed"}`);
      }
      return current;
    },
    /**
     * @param {*} value - An answer of the import routes
     * @returns {boolean} Whether it is an import (not yet a media, which has a `path`)
     */
    isImport(value) {
      return !!value
        && typeof value === "object"
        && typeof value.id === "string"
        && typeof value.status === "string"
        && !("path" in value);
    },
    /**
     * @param {*} value - An answer of the import routes
     * @returns {boolean} Whether it is an import still running
     */
    isRunningImport(value) {
      return this.isImport(value) && value.status === "running";
    },
    /**
     * @param {object} post - A post of `listPosts`
     * @returns {string} A short label: channel, date and the start of the text
     */
    postLabel(post) {
      const text = (post.content || "").replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      const excerpt = text.length > 60
        ? `${text.slice(0, 60)}...`
        : text;
      const channel = post.integration?.name
        ? `${post.integration.name}, `
        : "";
      return `${channel}${(post.publishDate || "").slice(0, 10)}: ${excerpt || post.id}`;
    },
  },
};
