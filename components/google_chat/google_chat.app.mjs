import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "google_chat",
  propDefinitions: {
    spaceId: {
      type: "string",
      label: "Space ID",
      description: "The ID of the space, without the `spaces/` prefix, e.g. `AAAAabc123`. Use **List Spaces** to find it: its `name` field is `spaces/AAAAabc123`, so pass only the part after `spaces/`.",
    },
    messageId: {
      type: "string",
      label: "Message ID",
      description: "The ID of the message, without the `spaces/{space}/messages/` prefix, e.g. `abc123.def456`. Use **List Messages** to find it: its `name` field is `spaces/AAAAabc123/messages/abc123.def456`, so pass only the last part.",
    },
    memberId: {
      type: "string",
      label: "Member ID",
      description: "The ID of the membership, without the `spaces/{space}/members/` prefix, e.g. `123456789012345678901`. Use **List Members** to find it: its `name` field is `spaces/AAAAabc123/members/123456789012345678901`, so pass only the last part.",
    },
    pageSize: {
      type: "integer",
      label: "Page Size",
      description: "The maximum number of items to return, e.g. `50`. If unspecified, the API default applies.",
      optional: true,
    },
    pageToken: {
      type: "string",
      label: "Page Token",
      description: "Use the `nextPageToken` from the previous response of the same list action to retrieve the subsequent page, e.g. `CiAKGjBpNDd2Nmp2Zml2cXRwYjBpOXA`.",
      optional: true,
    },
  },
  methods: {
    getUrl(endpoint) {
      return `https://chat.googleapis.com/v1${endpoint}`;
    },
    getHeaders(headers) {
      return {
        "Authorization": `Bearer ${this.$auth.oauth_access_token}`,
        "Content-Type": "application/json",
        ...headers,
      };
    },
    makeRequest({
      $ = this, url, path, headers, ...args
    } = {}) {
      const config = {
        headers: this.getHeaders(headers),
        url: url || this.getUrl(path),
        ...args,
      };

      return axios($, config);
    },
    createMessage({
      spaceId, ...opts
    }) {
      return this.makeRequest({
        method: "POST",
        path: `/spaces/${spaceId}/messages`,
        ...opts,
      });
    },
    listMessages({
      $ = this,
      spaceId,
      params,
    }) {
      return this.makeRequest({
        $,
        method: "GET",
        path: `/spaces/${spaceId}/messages`,
        params,
      });
    },
    listMembers({
      $ = this,
      spaceId,
      params,
    }) {
      return this.makeRequest({
        $,
        method: "GET",
        path: `/spaces/${spaceId}/members`,
        params,
      });
    },
    getMessage({
      $ = this,
      spaceId,
      messageId,
    }) {
      return this.makeRequest({
        $,
        method: "GET",
        path: `/spaces/${spaceId}/messages/${messageId}`,
      });
    },
    getSpace({
      $ = this,
      spaceId,
    }) {
      return this.makeRequest({
        $,
        method: "GET",
        path: `/spaces/${spaceId}`,
      });
    },
    getMember({
      $ = this,
      spaceId,
      memberId,
    }) {
      return this.makeRequest({
        $,
        method: "GET",
        path: `/spaces/${spaceId}/members/${memberId}`,
      });
    },
    listSpaces({
      $ = this,
      params,
    }) {
      return this.makeRequest({
        $,
        method: "GET",
        path: "/spaces",
        params,
      });
    },
    uploadFile({
      spaceId, ...opts
    }) {
      return this.makeRequest({
        method: "POST",
        url: `https://chat.googleapis.com/upload/v1/spaces/${spaceId}/attachments:upload`,
        ...opts,
      });
    },
  },
};
