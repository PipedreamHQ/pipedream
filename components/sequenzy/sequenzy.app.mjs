import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "sequenzy",
  propDefinitions: {
    email: {
      type: "string",
      label: "Email",
      description: "The subscriber's email address, e.g. `jane@example.com`.",
    },
    externalId: {
      type: "string",
      label: "External ID",
      description: "Your application's unique identifier for the subscriber, e.g. `user_12345`.",
      optional: true,
    },
    tag: {
      type: "string",
      label: "Tag",
      description: "The tag name, e.g. `premium` or `newsletter`. Tag names are normalized to lowercase with whitespace replaced by hyphens.",
    },
    lists: {
      type: "string[]",
      label: "Lists",
      description: "An array of list IDs to add the subscriber to, e.g. `[\"lst_abc123\"]`. Use **List Lists** to find valid list IDs (the `id` field).",
      optional: true,
      async options() {
        const { lists = [] } = await this.listLists();
        return lists.map(({
          id: value,
          name: label,
        }) => ({
          label,
          value,
        }));
      },
    },
  },
  methods: {
    _makeRequest({
      $ = this,
      headers,
      ...args
    }) {
      return axios($, {
        baseURL: "https://api.sequenzy.com/api/v1",
        headers: {
          Authorization: `Bearer ${this.$auth.api_key}`,
          ...headers,
        },
        ...args,
      });
    },
    sendTransactionalEmail(args = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/transactional/send",
        ...args,
      });
    },
    addSubscriber(args = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/subscribers",
        ...args,
      });
    },
    getSubscriber({
      email,
      ...args
    }) {
      return this._makeRequest({
        url: `/subscribers/${encodeURIComponent(email)}`,
        ...args,
      });
    },
    triggerEvent(args = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/subscribers/events",
        ...args,
      });
    },
    addTag(args = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/subscribers/tags",
        ...args,
      });
    },
    removeTag(args = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/subscribers/tags/remove",
        ...args,
      });
    },
    listLists(args = {}) {
      return this._makeRequest({
        url: "/lists",
        ...args,
      });
    },
  },
};
