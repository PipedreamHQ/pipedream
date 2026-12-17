import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "whatsable",
  propDefinitions: {
    to: {
      type: "string",
      label: "Recipient",
      description: "The recipient: an E.164 phone number (e.g. `+15551234567`; spaces and dashes are allowed), a business-scoped WhatsApp user ID (e.g. `US.13491208655302741918`), or a WhatsApp `@username` (e.g. `@ada`). Use **List Contacts** and read a contact's `wa_user_id` or `username` to get these.",
    },
    from: {
      type: "string",
      label: "From Number",
      description: "The Whatsable number to send from. Leave blank to use the API key's default number. Use **List Numbers** and pass a number's `id` (e.g. `cm2v8b1a00001qz8h3j4k5l6m`) or its E.164 phone (e.g. `+15551234567`).",
      optional: true,
      async options({ prevContext }) {
        return this._paginatedOptions({
          prevContext,
          fn: this.listNumbers,
          mapper: ({
            id, phone, display_name: displayName,
          }) => ({
            label: displayName
              ? `${displayName} (${phone})`
              : phone,
            value: id,
          }),
        });
      },
    },
    numberId: {
      type: "string",
      label: "Number ID",
      description: "Only include data for this Whatsable number. Use **List Numbers** and pass a number's `id`, e.g. `cm2v8b1a00001qz8h3j4k5l6m`.",
      optional: true,
      async options({ prevContext }) {
        return this._paginatedOptions({
          prevContext,
          fn: this.listNumbers,
          mapper: ({
            id, phone, display_name: displayName,
          }) => ({
            label: displayName
              ? `${displayName} (${phone})`
              : phone,
            value: id,
          }),
        });
      },
    },
    labelId: {
      type: "string",
      label: "Label ID",
      description: "Only include contacts with this label. Use **List Labels** and pass a label's `id`, e.g. `cm2v8m9z00004qz8hq7r8s9t0`.",
      optional: true,
      async options({ prevContext }) {
        return this._paginatedOptions({
          prevContext,
          fn: this.listLabels,
          mapper: ({
            id, name,
          }) => ({
            label: name,
            value: id,
          }),
        });
      },
    },
    text: {
      type: "string",
      label: "Message Text",
      description: "The text message body, up to 4096 characters, e.g. `Hi Ada, your order has shipped.`",
    },
    previewUrl: {
      type: "boolean",
      label: "Preview URL",
      description: "Show a preview of the first link in the message, e.g. `true`.",
      optional: true,
      default: false,
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "The maximum number of results to return. The action follows `next_cursor` until it has this many or there are no more, e.g. `50`.",
      optional: true,
      default: 100,
      min: 1,
    },
    phone: {
      type: "string",
      label: "Phone Number",
      description: "A contact's phone number in E.164 format, e.g. `+15551234567`.",
      optional: true,
    },
    waUserId: {
      type: "string",
      label: "WhatsApp User ID",
      description: "A contact's business-scoped WhatsApp user ID: a country code, a period, then letters and digits, e.g. `US.13491208655302741918`. Use **List Contacts** and read a contact's `wa_user_id`.",
      optional: true,
    },
    query: {
      type: "string",
      label: "Search",
      description: "Match contacts by name (partial, ignoring case), `@username`, or three or more phone digits, e.g. `ada` or `5551234`.",
      optional: true,
    },
    analyticsFrom: {
      type: "string",
      label: "Start Date",
      description: "The first day of the period, in `YYYY-MM-DD` format (e.g. `2026-11-01`).",
    },
    analyticsTo: {
      type: "string",
      label: "End Date",
      description: "The last day of the period, in `YYYY-MM-DD` format (e.g. `2026-11-30`).",
    },
    timeZone: {
      type: "string",
      label: "Time Zone",
      description: "The IANA time zone the days are counted in (e.g. `America/New_York`).",
      optional: true,
      default: "UTC",
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.whatsable.app/v1";
    },
    /**
     * Makes an authenticated request to the Whatsable API v1.
     * @param {object} opts - axios options plus `$` and `path`
     * @returns {Promise<object>} the response body
     */
    _makeRequest({
      $ = this, path = "", headers = {}, ...opts
    } = {}) {
      return axios($, {
        ...opts,
        url: `${this._baseUrl()}${path}`,
        headers: {
          ...headers,
          Authorization: `Bearer ${this.$auth.api_key}`,
        },
      });
    },
    async _paginatedOptions({
      prevContext, fn, mapper,
    }) {
      const {
        data = [], next_cursor: nextCursor,
      } = await fn.call(this, {
        params: {
          limit: 100,
          ...(prevContext?.cursor
            ? {
              cursor: prevContext.cursor,
            }
            : {}),
        },
      });
      return {
        options: data.map(mapper),
        context: {
          cursor: nextCursor,
        },
      };
    },
    /**
     * Follows `next_cursor` on a list endpoint and yields each item.
     * @param {object} opts
     * @param {Function} opts.fn - an app list method
     * @param {object} [opts.params] - query parameters
     * @param {number} [opts.max] - stop after this many items
     */
    async *paginate({
      fn, params = {}, max, ...opts
    }) {
      let cursor;
      let count = 0;
      do {
        const {
          data = [], has_more: hasMore, next_cursor: nextCursor,
        } = await fn.call(this, {
          ...opts,
          params: {
            ...params,
            limit: 100,
            ...(cursor
              ? {
                cursor,
              }
              : {}),
          },
        });
        for (const item of data) {
          yield item;
          if (max && ++count >= max) return;
        }
        if (hasMore && nextCursor && nextCursor === cursor) {
          throw new Error(`Whatsable returned the same pagination cursor twice (${cursor})`);
        }
        cursor = hasMore
          ? nextCursor
          : null;
      } while (cursor);
    },
    /**
     * Collects up to `max` items from a list endpoint.
     * @returns {Promise<object[]>}
     */
    async getAll(opts) {
      const items = [];
      for await (const item of this.paginate(opts)) {
        items.push(item);
      }
      return items;
    },
    sendMessage(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/messages",
        ...opts,
      });
    },
    listMessages(opts = {}) {
      return this._makeRequest({
        path: "/messages",
        ...opts,
      });
    },
    getMessage({
      messageId, ...opts
    }) {
      return this._makeRequest({
        path: `/messages/${encodeURIComponent(messageId)}`,
        ...opts,
      });
    },
    listTemplates(opts = {}) {
      return this._makeRequest({
        path: "/templates",
        ...opts,
      });
    },
    listContacts(opts = {}) {
      return this._makeRequest({
        path: "/contacts",
        ...opts,
      });
    },
    createContact(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/contacts",
        ...opts,
      });
    },
    listNumbers(opts = {}) {
      return this._makeRequest({
        path: "/numbers",
        ...opts,
      });
    },
    listConversations(opts = {}) {
      return this._makeRequest({
        path: "/conversations",
        ...opts,
      });
    },
    listLabels(opts = {}) {
      return this._makeRequest({
        path: "/labels",
        ...opts,
      });
    },
    createLabel(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/labels",
        ...opts,
      });
    },
    scheduleMessage(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/scheduled-messages",
        ...opts,
      });
    },
    cancelScheduledMessage({
      scheduledMessageId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/scheduled-messages/${encodeURIComponent(scheduledMessageId)}/cancel`,
        ...opts,
      });
    },
    /**
     * Reads one of the analytics reports.
     * @param {object} opts
     * @param {"messages"|"templates"|"conversations"} opts.report
     */
    getAnalytics({
      report, ...opts
    }) {
      return this._makeRequest({
        path: `/analytics/${report}`,
        ...opts,
      });
    },
  },
};
