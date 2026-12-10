import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "postsyncer",
  propDefinitions: {
    workspaceId: {
      type: "integer",
      label: "Workspace",
      description: "Select a PostSyncer workspace.",
      async options() {
        const workspaces = await this.listWorkspaces();
        return (workspaces || []).map((ws) => ({
          label: `${ws.name} (#${ws.id})`,
          value: ws.id,
        }));
      },
    },
    accountIds: {
      type: "integer[]",
      label: "Accounts",
      description: "Social accounts to publish to. Leave empty to use the workspace default accounts.",
      optional: true,
      async options({ workspaceId }) {
        if (!workspaceId) {
          return [];
        }
        const accounts = await this.listAccounts({
          params: {
            workspace_id: workspaceId,
          },
        });
        return (accounts || []).map((acc) => ({
          label: `${acc.name || acc.username || acc.id} (${acc.platform})`,
          value: acc.id,
        }));
      },
    },
    postId: {
      type: "integer",
      label: "Post ID",
      description: "The ID of the PostSyncer post.",
      async options({ workspaceId }) {
        const response = await this.listPosts({
          params: {
            workspace_id: workspaceId,
            per_page: 25,
          },
        });
        const posts = response?.data || [];
        return posts.map((post) => {
          const preview = post.content?.[0]?.text?.slice(0, 60) || `Post #${post.id}`;
          return {
            label: `#${post.id} (${post.status}) — ${preview}`,
            value: post.id,
          };
        });
      },
    },
  },
  methods: {
    _baseUrl() {
      return "https://postsyncer.com/api/v1";
    },
    _headers(extra = {}) {
      return {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "Accept": "application/json",
        "Content-Type": "application/json",
        "User-Agent": "pipedream-postsyncer/1.0.0",
        ...extra,
      };
    },
    async _makeRequest({
      $, path, method = "GET", params, data, headers,
    }) {
      return axios($ ?? this, {
        url: `${this._baseUrl()}${path}`,
        method,
        headers: this._headers(headers),
        params,
        data,
      });
    },
    listWorkspaces(opts = {}) {
      return this._makeRequest({
        path: "/workspaces",
        ...opts,
      });
    },
    listAccounts(opts = {}) {
      return this._makeRequest({
        path: "/accounts",
        ...opts,
      });
    },
    createPost(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/posts",
        ...opts,
      });
    },
    getPost({
      postId, ...opts
    }) {
      return this._makeRequest({
        path: `/posts/${postId}`,
        ...opts,
      });
    },
    listPosts(opts = {}) {
      return this._makeRequest({
        path: "/posts",
        ...opts,
      });
    },
    deletePost({
      postId, ...opts
    }) {
      return this._makeRequest({
        method: "DELETE",
        path: `/posts/${postId}`,
        ...opts,
      });
    },
    importMediaFromUrl(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/media/upload/url",
        ...opts,
      });
    },
    createComment(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/comments",
        ...opts,
      });
    },
    createConnectLink(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/accounts/connect-links",
        ...opts,
      });
    },
    getAnalyticsSummary(opts = {}) {
      return this._makeRequest({
        path: "/analytics",
        ...opts,
      });
    },
    createWebhook(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/webhooks",
        ...opts,
      });
    },
    deleteWebhook({
      webhookId, ...opts
    }) {
      return this._makeRequest({
        method: "DELETE",
        path: `/webhooks/${webhookId}`,
        ...opts,
      });
    },
  },
};
