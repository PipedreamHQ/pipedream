import { axios } from "@pipedream/platform";
import {
  BASE_URL,
  LANGUAGE_OPTIONS,
  REPLIES_PAGE_SIZE,
  REPLY_STATUS_OPTIONS,
  VERIFY_STATUS_OPTIONS,
} from "./common/constants.mjs";

export default {
  type: "app",
  app: "bulko",
  propDefinitions: {
    email: {
      type: "string",
      label: "Email Address",
      description: "The email address to check, for example `jane@company.com`.",
    },
    emails: {
      type: "string[]",
      label: "Email Addresses",
      description: "A list of email addresses. You can map an array from a previous step.",
    },
    campaignId: {
      type: "integer",
      label: "Campaign ID",
      description: "The numeric ID of the campaign, returned by **Launch Campaign** and shown in the campaign URL in the Bulko dashboard.",
    },
    subscriberListId: {
      type: "integer",
      label: "Subscriber List ID",
      description: "The ID of an existing subscriber list, returned by **Import Subscribers**.",
    },
    jobId: {
      type: "string",
      label: "Verification Job ID",
      description: "The ID returned by **Create Email Verification Job**, for example `vj_18d77ef3ce87e8bd`.",
    },
    verifyStatus: {
      type: "string",
      label: "Result Status",
      description: "Only return results with this status.",
      options: VERIFY_STATUS_OPTIONS,
      optional: true,
    },
    replyStatus: {
      type: "string",
      label: "Status",
      description: "Only return replies with this status. Leave empty for all.",
      options: REPLY_STATUS_OPTIONS,
      optional: true,
    },
    language: {
      type: "string",
      label: "Language",
      description: "Language of the unsubscribe page and footer.",
      options: LANGUAGE_OPTIONS,
      optional: true,
      default: "en",
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "The maximum number of items to return.",
      min: 1,
      default: 100,
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return BASE_URL;
    },
    _headers() {
      return {
        Authorization: `Bearer ${this.$auth.api_key}`,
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
    getBalance(opts = {}) {
      return this._makeRequest({
        path: "/account/balance",
        ...opts,
      });
    },
    verifyEmail(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/verify",
        ...opts,
      });
    },
    createVerifyJob(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/verify/jobs",
        ...opts,
      });
    },
    getVerifyJob({
      jobId, ...opts
    }) {
      return this._makeRequest({
        path: `/verify/jobs/${encodeURIComponent(jobId)}`,
        ...opts,
      });
    },
    getVerifyJobResults({
      jobId, ...opts
    }) {
      return this._makeRequest({
        path: `/verify/jobs/${encodeURIComponent(jobId)}/results`,
        ...opts,
      });
    },
    importSubscribers(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/subscribers/import",
        ...opts,
      });
    },
    launchCampaign(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/campaigns/launch",
        ...opts,
      });
    },
    getCampaignStats({
      campaignId, ...opts
    }) {
      return this._makeRequest({
        path: `/campaigns/${campaignId}/stats`,
        ...opts,
      });
    },
    listReplies(opts = {}) {
      return this._makeRequest({
        path: "/replies",
        ...opts,
      });
    },
    checkSuppression(opts = {}) {
      return this._makeRequest({
        path: "/suppressions/check",
        ...opts,
      });
    },
    listSmtpAccesses(opts = {}) {
      return this._makeRequest({
        path: "/smtp/accesses",
        ...opts,
      });
    },
    async *paginateReplies({
      $, params = {}, maxResults,
    }) {
      let offset = 0;
      let count = 0;
      while (true) {
        const {
          items = [], total = 0,
        } = await this.listReplies({
          $,
          params: {
            ...params,
            limit: REPLIES_PAGE_SIZE,
            offset,
          },
        });
        for (const item of items) {
          yield item;
          if (maxResults && ++count >= maxResults) {
            return;
          }
        }
        offset += items.length;
        if (!items.length || offset >= total) {
          return;
        }
      }
    },
  },
};
