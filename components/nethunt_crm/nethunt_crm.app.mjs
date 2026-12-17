import {
  axios, ConfigurationError,
} from "@pipedream/platform";
import {
  DEFAULT_LOOKBACK_MS,
  FIELD_KEYS_LABEL,
  MAX_PAGE_SIZE,
  TIMELINE_TYPE_COMMENT,
  V1_BASE_URL,
  V2_BASE_URL,
  V2_KEY_PREFIX,
} from "./common/constants.mjs";

export default {
  type: "app",
  app: "nethunt_crm",
  propDefinitions: {
    folderId: {
      type: "string",
      label: "Folder",
      description: "The Folder ID.",
      async options() {
        const folders = await this.listFolders();
        return folders.map((folder) => ({
          label: folder.name,
          value: folder.id,
        }));
      },
    },
    recordId: {
      type: "string",
      label: "Record",
      description: "The Record ID. This prop will list records up to 1 month ago.",
      async options({
        folderId, prevContext,
      }) {
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        if (this._isV2()) {
          if (prevContext?.done) {
            return [];
          }
          const {
            records, nextSince,
          } = await this._listRecordsPage({
            folderId,
            params: {
              since: prevContext?.since || monthAgo,
            },
          });
          return {
            options: records.map((record) => ({
              label: record.fields.Name,
              value: record.id,
            })),
            context: {
              since: nextSince,
              done: !nextSince,
            },
          };
        }
        const records = await this.listRecentlyCreatedRecordsInFolder({
          folderId,
          params: {
            since: monthAgo,
          },
        });
        return records.reverse().map((record) => ({
          label: record.fields.Name,
          value: record.id,
        }));
      },
    },
  },
  methods: {
    _isV2() {
      return this.$auth.api_key?.startsWith(V2_KEY_PREFIX);
    },
    async _makeRequest({
      $ = this, path, headers, ...opts
    }) {
      if (this._isV2()) {
        return axios($, {
          ...opts,
          url: V2_BASE_URL + path,
          headers: {
            ...headers,
            Authorization: `Bearer ${this.$auth.api_key}`,
          },
        });
      }
      return axios($, {
        ...opts,
        url: V1_BASE_URL + path,
        headers,
        auth: {
          username: this.$auth.email_address,
          password: this.$auth.api_key,
        },
      });
    },
    async _listRecordsPage({
      folderId, params, ...opts
    }) {
      return this._makeRequest({
        ...opts,
        path: `/folders/${folderId}/records`,
        params: {
          ...params,
          fieldKeys: FIELD_KEYS_LABEL,
        },
      });
    },
    async _listRecordsSince({
      folderId, params, ...opts
    }) {
      const records = [];
      let since = params?.since;
      do {
        const response = await this._listRecordsPage({
          ...opts,
          folderId,
          params: {
            since,
            limit: MAX_PAGE_SIZE,
          },
        });
        records.push(...response.records);
        since = response.nextSince;
      } while (since);
      return records.reverse();
    },
    async listFolders(opts = {}) {
      return this._makeRequest({
        ...opts,
        path: this._isV2()
          ? "/folders"
          : "/triggers/writable-folder",
      });
    },
    async listRecentlyCreatedRecordsInFolder({
      folderId, ...opts
    }) {
      if (this._isV2()) {
        const records = await this._listRecordsSince({
          ...opts,
          folderId,
        });
        const sinceMs = opts.params?.since
          ? new Date(opts.params.since).getTime()
          : Date.now() - DEFAULT_LOOKBACK_MS;
        return records.filter((record) => record.createdAt >= sinceMs);
      }
      return this._makeRequest({
        ...opts,
        path: `/triggers/new-record/${folderId}`,
      });
    },
    async listRecentlyUpdatedRecordsInFolder({
      folderId, ...opts
    }) {
      if (this._isV2()) {
        const records = await this._listRecordsSince({
          ...opts,
          folderId,
        });
        // v2 also returns newly created records
        return records.filter((record) => record.updatedAt > record.createdAt);
      }
      return this._makeRequest({
        ...opts,
        path: `/triggers/updated-record/${folderId}`,
      });
    },
    async listRecentlyCreatedCommentsInFolder({
      folderId, params, ...opts
    }) {
      if (this._isV2()) {
        const comments = [];
        let cursor;
        do {
          const response = await this._makeRequest({
            ...opts,
            path: `/folders/${folderId}/timeline`,
            params: {
              types: TIMELINE_TYPE_COMMENT,
              from: params?.since || new Date(Date.now() - DEFAULT_LOOKBACK_MS),
              limit: MAX_PAGE_SIZE,
              cursor,
            },
          });
          comments.push(...response.events);
          cursor = response.nextCursor;
        } while (cursor);
        return comments;
      }
      return this._makeRequest({
        ...opts,
        params,
        path: `/triggers/new-comment/${folderId}`,
      });
    },
    async createComment({
      folderId, recordId, ...opts
    }) {
      return this._makeRequest({
        ...opts,
        method: "post",
        path: this._isV2()
          ? `/folders/${folderId}/records/${recordId}/timeline/comments`
          : `/actions/create-comment/${recordId}`,
      });
    },
    async linkGmailThread({
      recordId, ...opts
    }) {
      if (this._isV2()) {
        throw new ConfigurationError("Linking a Gmail thread requires a legacy NetHunt API key. NetHunt API v2 (`nh_live_` keys) has no equivalent endpoint.");
      }
      return this._makeRequest({
        ...opts,
        method: "post",
        path: `/actions/link-gmail-thread/${recordId}`,
      });
    },
    async findRecordById({
      folderId, recordId, ...opts
    }) {
      if (this._isV2()) {
        const record = await this._makeRequest({
          ...opts,
          path: `/folders/${folderId}/records/${recordId}`,
          params: {
            fieldKeys: FIELD_KEYS_LABEL,
          },
        });
        return [
          record,
        ];
      }
      return this._makeRequest({
        ...opts,
        path: `/searches/find-record/${folderId}?recordId=${recordId}`,
      });
    },
    async findRecords({
      folderId, query, limit, ...opts
    }) {
      if (this._isV2()) {
        const { records } = await this._makeRequest({
          ...opts,
          path: `/folders/${folderId}/records/search`,
          params: {
            text: query,
            limit: limit ?? 1,
            fieldKeys: FIELD_KEYS_LABEL,
          },
        });
        return records;
      }
      let path = `/searches/find-record/${folderId}?limit=${limit ?? 1}`;
      if (query?.length) {
        path += `&query=${encodeURIComponent(query)}`;
      }
      return this._makeRequest({
        ...opts,
        path,
      });
    },
    async createRecord({
      folderId, data, ...opts
    }) {
      if (this._isV2()) {
        return this._makeRequest({
          ...opts,
          method: "post",
          path: `/folders/${folderId}/records`,
          params: {
            fieldKeys: FIELD_KEYS_LABEL,
          },
          data: {
            fields: data.fields,
          },
        });
      }
      return this._makeRequest({
        ...opts,
        data,
        method: "post",
        path: `/actions/create-record/${folderId}`,
      });
    },
    async updateRecord({
      folderId, recordId, overwrite = false, data, ...opts
    }) {
      if (this._isV2()) {
        return this._makeRequest({
          ...opts,
          method: "patch",
          path: `/folders/${folderId}/records/${recordId}`,
          params: {
            fieldKeys: FIELD_KEYS_LABEL,
          },
          data: {
            fields: data.fields,
          },
        });
      }
      return this._makeRequest({
        ...opts,
        method: "post",
        path: `/actions/update-record/${recordId}?overwrite=${overwrite}`,
        data: {
          fieldActions: data.fieldActions,
        },
      });
    },
  },
};
