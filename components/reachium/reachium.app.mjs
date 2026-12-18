import { axios } from "@pipedream/platform";
import {
  DEFAULT_MAX_RESULTS,
  LEAD_TAGS,
  MAX_PAGE_SIZE,
} from "./common/constants.mjs";

export default {
  type: "app",
  app: "reachium",
  propDefinitions: {
    campaignId: {
      type: "string",
      label: "Campaign ID",
      description: "The ID of the campaign (a UUID), e.g. `3f2b8c1e-9a4d-4e7b-b1c2-5d6e7f8a9b0c`."
        + " Use **List Campaigns** to find it (the `id` field).",
      async options({ prevContext }) {
        const { data } = await this.listCampaigns({
          params: {
            limit: MAX_PAGE_SIZE,
            cursor: prevContext?.cursor,
          },
        });
        return {
          options: data.items.map(({
            id: value, name,
          }) => ({
            label: name || value,
            value,
          })),
          context: {
            cursor: data.next_cursor,
          },
        };
      },
    },
    leadId: {
      type: "string",
      label: "Lead ID",
      description: "The ID of the lead (a UUID), e.g. `8d1f0a52-6c3e-4b9a-a7d4-2e5f6a7b8c9d`."
        + " Use **Find Lead** (the `lead.id` field) or **List Campaign Leads** (the `lead_id` field) to find it.",
    },
    leadTags: {
      type: "string[]",
      label: "Tags",
      description: "One or more lead tags, e.g. `[\"positive_reply\"]`. Valid values: `positive_reply`, `not_a_fit`,"
        + " `booked_in`, `no_engagement`, `off_platform_activity`, `follow_up_later`, `do_not_contact`, `customer`.",
      options: LEAD_TAGS,
      optional: true,
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "Maximum number of results to return, e.g. `25`. Defaults to `50`.",
      min: 1,
      default: DEFAULT_MAX_RESULTS,
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return "https://app.reachium.io/api/v1";
    },
    _headers(headers) {
      return {
        Authorization: `Bearer ${this.$auth.api_key}`,
        ...headers,
      };
    },
    _makeRequest({
      $ = this, headers, ...args
    }) {
      return axios($, {
        baseURL: this._baseUrl(),
        headers: this._headers(headers),
        ...args,
      });
    },
    listCampaigns(args = {}) {
      return this._makeRequest({
        url: "/campaigns",
        ...args,
      });
    },
    getCampaign({
      campaignId, ...args
    }) {
      return this._makeRequest({
        url: `/campaigns/${campaignId}`,
        ...args,
      });
    },
    listCampaignLeads({
      campaignId, ...args
    }) {
      return this._makeRequest({
        url: `/campaigns/${campaignId}/leads`,
        ...args,
      });
    },
    findLead(args = {}) {
      return this._makeRequest({
        url: "/leads",
        ...args,
      });
    },
    updateLead({
      leadId, ...args
    }) {
      return this._makeRequest({
        method: "PATCH",
        url: `/leads/${leadId}`,
        ...args,
      });
    },
    listConversations(args = {}) {
      return this._makeRequest({
        url: "/conversations",
        ...args,
      });
    },
    createWebhook(args = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/webhooks",
        ...args,
      });
    },
    deleteWebhook({
      webhookId, ...args
    }) {
      return this._makeRequest({
        method: "DELETE",
        url: `/webhooks/${webhookId}`,
        ...args,
      });
    },
    /**
     * Follows `next_cursor` over a list endpoint that returns
     * `{ data: { items, next_cursor } }`, yielding up to `max` items.
     */
    async *paginate({
      fn, args = {}, max,
    }) {
      let cursor;
      let count = 0;
      do {
        // `fn` is an app method passed without its receiver, so call it on the app.
        const { data } = await fn.call(this, {
          ...args,
          params: {
            ...args.params,
            cursor,
          },
        });
        for (const item of data?.items ?? []) {
          yield item;
          if (max && ++count >= max) {
            return;
          }
        }
        cursor = data?.next_cursor;
      } while (cursor);
    },
  },
};
