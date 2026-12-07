import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "trustline",
  propDefinitions: {
    documentId: {
      type: "string",
      label: "Document ID",
      description: "The ID of a Trustline document (starts with `env_`).",
      async options({ prevContext }) {
        const docs = await this.listDocuments({
          params: {
            limit: 50,
            ...(prevContext?.cursor
              ? {
                cursor: prevContext.cursor,
              }
              : {}),
          },
        });
        return {
          options: docs.map(({
            id: value, title, status,
          }) => ({
            label: `${title} (${status})`,
            value,
          })),
          context: {
            cursor: docs.length === 50
              ? docs[docs.length - 1].id
              : null,
          },
        };
      },
    },
  },
  methods: {
    _baseUrl() {
      return "https://trustline.app/api/v1";
    },
    _headers() {
      return {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "User-Agent": "pipedream-trustline",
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
    /**
     * Get the plan and whether the account can send.
     * @returns {Promise<{plan: string, status: string, canSend: boolean}>}
     */
    getAccount(opts = {}) {
      return this._makeRequest({
        path: "/account",
        ...opts,
      });
    },
    /**
     * Create a document and, with `send: true`, email the signers.
     * @param {object} opts.data - `{title, text|pdf, signers, message?, expiresInDays?, send?}`
     */
    createDocument(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/envelopes",
        ...opts,
      });
    },
    getDocument({
      documentId, ...opts
    }) {
      return this._makeRequest({
        path: `/envelopes/${encodeURIComponent(documentId)}`,
        ...opts,
      });
    },
    getDownloadLinks({
      documentId, ...opts
    }) {
      return this._makeRequest({
        path: `/envelopes/${encodeURIComponent(documentId)}/download`,
        ...opts,
      });
    },
    listDocuments(opts = {}) {
      return this._makeRequest({
        path: "/envelopes",
        ...opts,
      });
    },
    /**
     * Register a webhook endpoint.
     * @returns {Promise<{id: string, secret: string}>}
     */
    createHook(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/webhooks",
        ...opts,
      });
    },
    deleteHook({
      hookId, ...opts
    }) {
      return this._makeRequest({
        method: "DELETE",
        path: `/webhooks/${encodeURIComponent(hookId)}`,
        ...opts,
      });
    },
    listHooks(opts = {}) {
      return this._makeRequest({
        path: "/webhooks",
        ...opts,
      });
    },
  },
};
