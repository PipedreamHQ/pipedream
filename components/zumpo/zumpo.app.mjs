import { axios } from "@pipedream/platform";
import {
  DEFAULT_BASE_URL,
  PUBLISHING_PLATFORMS,
} from "./common/constants.mjs";

export default {
  type: "app",
  app: "zumpo",
  propDefinitions: {
    profileId: {
      type: "string",
      label: "Profile ID",
      description: "The Zumpo profile (brand or workspace) ID to scope this request to.",
      async options({ prevContext }) {
        const { nextCursor: cursor } = prevContext;
        if (cursor === null) {
          return [];
        }
        const response = await this.listProfiles({
          limit: 100,
          cursor,
        });
        const items = response?.data ?? response?.profiles ?? [];
        return {
          options: items.map((profile) => ({
            label: profile.name || profile.id,
            value: profile.id,
          })),
          context: {
            nextCursor: response?.hasMore
              ? response?.nextCursor ?? null
              : null,
          },
        };
      },
    },
    accountId: {
      type: "string",
      label: "Account ID",
      description: "The connected Zumpo social or messaging account ID. Use **List Accounts** to find it.",
      async options({
        prevContext,
        profileId,
        platform,
      }) {
        const { nextCursor: cursor } = prevContext;
        if (cursor === null) {
          return [];
        }
        const response = await this.listAccounts({
          limit: 100,
          cursor,
          profileId,
          platform,
        });
        const items = response?.data ?? response?.accounts ?? [];
        return {
          options: items.map((account) => {
            const labelBase = account.displayName || account.username || account.id;
            return {
              label: account.platform
                ? `${labelBase} (${account.platform})`
                : labelBase,
              value: account.id,
            };
          }),
          context: {
            nextCursor: response?.hasMore
              ? response?.nextCursor ?? null
              : null,
          },
        };
      },
    },
    conversationId: {
      type: "string",
      label: "Conversation ID",
      description: "Existing provider conversation ID in the unified inbox.",
      async options({
        prevContext,
        accountId,
        profileId,
      }) {
        const { nextCursor: cursor } = prevContext;
        if (cursor === null) {
          return [];
        }
        const response = await this.listConversations({
          limit: 50,
          cursor,
          accountId,
          profileId,
        });
        const items = response?.data ?? [];
        const hasMore = Boolean(response?.pagination?.hasMore);
        return {
          options: items.map((conversation) => {
            const participant =
              conversation.participantName ||
              conversation.participantId ||
              conversation.id;
            return {
              label: conversation.platform
                ? `${participant} (${conversation.platform})`
                : participant,
              value: conversation.id,
            };
          }),
          context: {
            nextCursor: hasMore
              ? response?.pagination?.nextCursor ?? null
              : null,
          },
        };
      },
    },
    content: {
      type: "string",
      label: "Post Content",
      description:
        "Text body of the post. May be omitted only when at least one team-owned media ID is supplied.",
    },
    platforms: {
      type: "string[]",
      label: "Platforms",
      description: "Social platforms to filter or target.",
      options: PUBLISHING_PLATFORMS,
    },
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description:
        "Optional client-generated retry key (max 255 characters) sent in the `Idempotency-Key` header so retries replay the original response.",
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return DEFAULT_BASE_URL;
    },
    _headers({
      idempotencyKey,
      headers = {},
    } = {}) {
      const result = {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "Content-Type": "application/json",
        ...headers,
      };
      if (idempotencyKey) {
        result["Idempotency-Key"] = idempotencyKey;
      }
      return result;
    },
    _cleanParams(params = {}) {
      const cleaned = {};
      for (const [
        key,
        value,
      ] of Object.entries(params)) {
        if (value === undefined || value === null || value === "") {
          continue;
        }
        if (Array.isArray(value)) {
          const filtered = value.filter(
            (item) => item !== undefined && item !== null && item !== "",
          );
          if (filtered.length > 0) {
            // Zumpo array query params use OpenAPI style=form, explode=false.
            cleaned[key] = filtered.join(",");
          }
          continue;
        }
        cleaned[key] = value;
      }
      return cleaned;
    },
    _makeRequest({
      $ = this,
      path,
      method = "GET",
      params,
      data,
      idempotencyKey,
      headers,
      ...otherOpts
    }) {
      const normalizedPath = path.startsWith("/")
        ? path
        : `/${path}`;
      const cleanedParams = params
        ? this._cleanParams(params)
        : undefined;
      const opts = {
        method,
        url: `${this._baseUrl()}${normalizedPath}`,
        headers: this._headers({
          idempotencyKey,
          headers,
        }),
        ...otherOpts,
      };
      if (cleanedParams && Object.keys(cleanedParams).length > 0) {
        opts.params = cleanedParams;
      }
      if (data !== undefined) {
        opts.data = data;
      }
      return axios($, opts);
    },
    listProfiles({
      $,
      ...params
    } = {}) {
      return this._makeRequest({
        $,
        method: "GET",
        path: "/profiles",
        params,
      });
    },
    listAccounts({
      $,
      ...params
    } = {}) {
      return this._makeRequest({
        $,
        method: "GET",
        path: "/accounts",
        params,
      });
    },
    listConversations({
      $,
      ...params
    } = {}) {
      return this._makeRequest({
        $,
        method: "GET",
        path: "/inbox/conversations",
        params,
      });
    },
    createPost({
      $,
      data,
      idempotencyKey,
      ...opts
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/posts",
        data,
        idempotencyKey,
        ...opts,
      });
    },
    sendConversionEvents({
      $,
      data,
      idempotencyKey,
      ...opts
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/events",
        data,
        idempotencyKey,
        ...opts,
      });
    },
    getAnalyticsDashboard({
      $,
      ...params
    } = {}) {
      return this._makeRequest({
        $,
        method: "GET",
        path: "/analytics/dashboard",
        params,
      });
    },
    sendInboxMessage({
      $,
      conversationId,
      data,
      idempotencyKey,
      ...opts
    }) {
      return this._makeRequest({
        $,
        method: "POST",
        path: `/inbox/conversations/${encodeURIComponent(conversationId)}/messages`,
        data,
        idempotencyKey,
        ...opts,
      });
    },
  },
};
