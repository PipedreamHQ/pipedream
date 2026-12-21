import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "blotato",
  propDefinitions: {
    accountId: {
      type: "string",
      label: "Account ID",
      description: "The ID of the connected social account, e.g. `98432`. Use **List Accounts** to find it (the `id` field).",
      async options() {
        const { items } = await this.listAccounts();
        return items.map(({
          id, platform, fullname, username,
        }) => ({
          label: `${platform}: ${fullname || username || id}`,
          value: id,
        }));
      },
    },
    text: {
      type: "string",
      label: "Text",
      description: "The main textual content of the post, e.g. `Our spring sale starts today`",
    },
    mediaUrls: {
      type: "string[]",
      label: "Media URLs",
      description: "An array of media URLs attached to the post, e.g. `[\"https://database.blotato.io/image.jpg\"]`. The URLs must be hosted by Blotato. Use **Upload Media** to get one (the `url` field).",
    },
    scheduledTime: {
      type: "string",
      label: "Scheduled Time",
      description: "The ISO 8601 timestamp when the post should be published, e.g. `2027-04-05T10:00:00Z`. If not provided, the post will be published immediately.",
      optional: true,
    },
    scheduleId: {
      type: "string",
      label: "Schedule ID",
      description: "The ID of the scheduled post, e.g. `1234567`. Use **List Schedules** to find it (the `id` field).",
      async options({ prevContext }) {
        // A null cursor means the previous page was the last one
        if (prevContext?.cursor === null) {
          return [];
        }
        const {
          items, cursor,
        } = await this.listSchedules({
          params: {
            limit: 50,
            cursor: prevContext?.cursor,
          },
        });
        return {
          options: items.map(({
            id, scheduledAt, draft,
          }) => ({
            label: `${scheduledAt} - ${draft.content.platform}: ${draft.content.text?.slice(0, 50) || id}`,
            value: id,
          })),
          context: {
            cursor: cursor ?? null,
          },
        };
      },
    },
  },
  methods: {
    _makeRequest({
      $ = this, path, method = "GET", data, headers = {}, ...opts
    }) {
      return axios($, {
        url: `https://backend.blotato.com${path}`,
        method,
        headers: {
          "blotato-api-key": `${this.$auth.api_key}`,
          "accept": "*/*",
          "x-blotato-client": "pipedream",
          ...headers,
        },
        data,
        ...opts,
      });
    },
    createPost({
      title, content, media, ...args
    } = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v2/posts",
        data: {
          title,
          content,
          media,
          ...args,
        },
      });
    },
    createVideoFromTemplate({
      $, templateId, inputs, isDraft, render, ...args
    } = {}) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/v2/videos/from-templates",
        data: {
          templateId,
          inputs,
          isDraft,
          render,
        },
        ...args,
      });
    },
    deleteVideo({
      $, videoId, ...args
    } = {}) {
      return this._makeRequest({
        $,
        method: "DELETE",
        path: `/v2/videos/${videoId}`,
        ...args,
      });
    },
    getVideo({
      $, videoId, ...args
    } = {}) {
      return this._makeRequest({
        $,
        path: `/v2/videos/creations/${videoId}`,
        ...args,
      });
    },
    uploadMedia({
      $, url, ...args
    } = {}) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/v2/media",
        data: {
          url,
        },
        ...args,
      });
    },
    listTemplates({
      fields, search, id, ...args
    } = {}) {
      return this._makeRequest({
        path: "/v2/videos/templates",
        params: {
          fields,
          search,
          id,
        },
        ...args,
      });
    },
    listAccounts(args = {}) {
      return this._makeRequest({
        path: "/v2/users/me/accounts",
        ...args,
      });
    },
    listSubaccounts({
      accountId, ...args
    } = {}) {
      return this._makeRequest({
        path: `/v2/users/me/accounts/${accountId}/subaccounts`,
        ...args,
      });
    },
    getPostStatus({
      postSubmissionId, ...args
    } = {}) {
      return this._makeRequest({
        path: `/v2/posts/${postSubmissionId}`,
        ...args,
      });
    },
    listSchedules(args = {}) {
      return this._makeRequest({
        path: "/v2/schedules",
        ...args,
      });
    },
    getSchedule({
      scheduleId, ...args
    } = {}) {
      return this._makeRequest({
        path: `/v2/schedules/${scheduleId}`,
        ...args,
      });
    },
    updateSchedule({
      scheduleId, ...args
    } = {}) {
      return this._makeRequest({
        method: "PATCH",
        path: `/v2/schedules/${scheduleId}`,
        ...args,
      });
    },
    deleteSchedule({
      scheduleId, ...args
    } = {}) {
      return this._makeRequest({
        method: "DELETE",
        path: `/v2/schedules/${scheduleId}`,
        ...args,
      });
    },
  },
};
