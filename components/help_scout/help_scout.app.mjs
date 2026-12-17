import { axios } from "@pipedream/platform";
import { nextCursorFromLinks } from "./common/utils.mjs";

export default {
  type: "app",
  app: "help_scout",
  propDefinitions: {
    page: {
      type: "integer",
      label: "Page",
      description: "The page of results to retrieve, zero-based.",
      min: 0,
      default: 0,
    },
    cursor: {
      type: "string",
      label: "Cursor",
      description: "Opaque pagination cursor. Pass the `nextCursor` returned by the previous call to **List Conversation ID Options** or **List Customer ID Options** to get the next page; leave empty for the first page. e.g. `eyJpZCI6MTIzNDV9`",
      optional: true,
    },
    agentId: {
      type: "string",
      label: "Agent ID",
      description: "ID of the agent to whom the conversation is assigned",
    },
    conversationId: {
      type: "string",
      label: "Conversation ID",
      description: "The unique identifier of the conversation.",
      async options({ prevContext }) {
        // A null cursor means the previous page had no `next` link
        if (prevContext?.cursor === null) {
          return [];
        }
        const response = await this.listConversations({
          params: {
            cursor: prevContext?.cursor || undefined,
          },
        });

        return {
          options: (response._embedded?.conversations ?? []).map(({
            id: value, subject, primaryCustomer,
          }) => ({
            label: `${subject}(${value}) - ${primaryCustomer?.email ?? ""}`,
            value,
          })),
          context: {
            cursor: nextCursorFromLinks(response),
          },
        };
      },
    },
    customerId: {
      type: "string",
      label: "Customer ID",
      description: "The unique identifier of the customer",
      async options({ prevContext }) {
        // A null cursor means the previous page had no `next` link
        if (prevContext?.cursor === null) {
          return [];
        }
        const response = await this.listCustomers({
          params: {
            cursor: prevContext?.cursor || undefined,
          },
        });

        return {
          options: (response._embedded?.customers ?? []).map(({
            id: value, firstName, lastName, _embedded,
          }) => {
            // v3 returns only the primary email, and a customer may have none
            const email = _embedded?.emails?.[0]?.value;
            const name = [
              firstName,
              lastName,
            ].filter(Boolean).join(" ");
            return {
              label: email
                ? `${name} - ${email}`
                : name || String(value),
              value,
            };
          }),
          context: {
            cursor: nextCursorFromLinks(response),
          },
        };
      },
    },
    userId: {
      type: "string",
      label: "User ID",
      description: "The unique identifier of the user",
      async options({ page }) {
        const { _embedded: { users } } = await this.listUsers({
          params: {
            page: page + 1,
          },
        });

        return users.map(({
          id: value, email: label,
        }) => ({
          label,
          value,
        }));
      },
    },
    tagId: {
      type: "string",
      label: "Tag ID",
      description: "The unique identifier of the tag",
      async options({ page }) {
        const { _embedded: { tags } } = await this.listTags({
          params: {
            page: page + 1,
          },
        });
        return tags.map(({
          id: value, name: label,
        }) => ({
          label,
          value,
        }));
      },
    },
    text: {
      type: "string",
      label: "Text",
      description: "The content of the note",
    },
  },
  methods: {
    _baseUrl(version = "v2") {
      return `https://api.helpscout.net/${version}`;
    },
    _headers() {
      return {
        Authorization: `Bearer ${this.$auth.oauth_access_token}`,
      };
    },
    _makeRequest({
      $ = this, path, version, ...opts
    }) {
      return axios($, {
        url: this._baseUrl(version) + path,
        headers: this._headers(),
        ...opts,
      });
    },
    getTag({
      tagId, ...opts
    }) {
      return this._makeRequest({
        path: `/tags/${tagId}`,
        ...opts,
      });
    },
    // The v2 list endpoints are removed on 2027-03-01; the v3 ones page by cursor
    listConversations(opts = {}) {
      return this._makeRequest({
        version: "v3",
        path: "/conversations",
        ...opts,
      });
    },
    listCustomers(opts = {}) {
      return this._makeRequest({
        version: "v3",
        path: "/customers",
        ...opts,
      });
    },
    listUsers(opts = {}) {
      return this._makeRequest({
        path: "/users",
        ...opts,
      });
    },
    listTags(opts = {}) {
      return this._makeRequest({
        path: "/tags",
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
    deleteWebhook(webhookId) {
      return this._makeRequest({
        method: "DELETE",
        path: `/webhooks/${webhookId}`,
      });
    },
    addNoteToConversation({
      conversationId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/conversations/${conversationId}/notes`,
        ...opts,
      });
    },
    createCustomer(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/customers",
        ...opts,
      });
    },
    sendReplyToConversation({
      conversationId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/conversations/${conversationId}/reply`,
        ...opts,
      });
    },
    getConversation({
      conversationId, ...opts
    }) {
      return this._makeRequest({
        path: `/conversations/${conversationId}`,
        ...opts,
      });
    },
    getConversationThreads({
      conversationId, ...opts
    }) {
      return this._makeRequest({
        path: `/conversations/${conversationId}/threads`,
        ...opts,
      });
    },
    updateConversation({
      conversationId, ...opts
    }) {
      return this._makeRequest({
        method: "PATCH",
        path: `/conversations/${conversationId}`,
        ...opts,
      });
    },
  },
};
