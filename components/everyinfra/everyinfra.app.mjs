import crypto from "crypto";
import { axios } from "@pipedream/platform";
import {
  IN_PROGRESS_STATUSES,
  RETRYABLE_STATUSES,
} from "./common/constants.mjs";

const RETRY_DELAYS_MS = [
  2000,
  5000,
  12000,
];

export default {
  type: "app",
  app: "everyinfra",
  propDefinitions: {
    platform: {
      type: "string",
      label: "Platform",
      description: "Target platform ID from EveryInfra's 126-platform catalog (e.g. `tiktok`, `youtube`, `xiaohongshu`, `pinduoduo`, `amazon`, `google_maps_reviews`).",
      async options() {
        const res = await this.listCatalog();
        const platforms = Array.isArray(res?.platforms)
          ? res.platforms
          : [];
        return platforms.map((p) => ({
          label: p,
          value: p,
        }));
      },
    },
    action: {
      type: "string",
      label: "Action",
      description: "Capability action ID for the selected platform (e.g. `search`, `shop_products`, `comments_batch`, `reviews`, `transcript`).",
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.everyinfra.com";
    },
    _headers(idempotencyKey) {
      const headers = {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "Content-Type": "application/json",
        "User-Agent": "pipedream-everyinfra/0.1.0",
      };
      if (idempotencyKey) {
        headers["Idempotency-Key"] = idempotencyKey;
      }
      return headers;
    },
    _sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    },
    async _makeRequest({
      $ = this,
      path,
      idempotencyKey,
      ...opts
    }) {
      let lastErr;
      for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
        try {
          return await axios($, {
            url: `${this._baseUrl()}${path}`,
            headers: this._headers(idempotencyKey),
            ...opts,
          });
        } catch (err) {
          lastErr = err;
          const status = err?.response?.status || err?.status;
          if (RETRYABLE_STATUSES.includes(status) && attempt < RETRY_DELAYS_MS.length) {
            await this._sleep(RETRY_DELAYS_MS[attempt]);
            continue;
          }
          throw err;
        }
      }
      throw lastErr;
    },
    async _maybePoll({
      $,
      response,
      maxWaitMs = 240000,
    }) {
      const jobId = response?.job_id || response?.data?.job_id;
      const status = String(response?.status || response?.data?.status || "")
        .toLowerCase();
      if (!jobId || (status && !IN_PROGRESS_STATUSES.includes(status))) {
        return response;
      }
      const deadline = Date.now() + maxWaitMs;
      while (Date.now() < deadline) {
        await this._sleep(3000);
        const poll = await this._makeRequest({
          $,
          path: `/api/v1/jobs/${encodeURIComponent(jobId)}`,
        });
        const pstatus = String(poll?.status || poll?.data?.status || "")
          .toLowerCase();
        if (pstatus && !IN_PROGRESS_STATUSES.includes(pstatus)) {
          return poll;
        }
      }
      throw new Error(`EveryInfra async job '${jobId}' timed out`);
    },
    listCatalog(opts = {}) {
      return this._makeRequest({
        path: "/api/v1/social/catalog",
        ...opts,
      });
    },
    getAccount(opts = {}) {
      return this._makeRequest({
        path: "/api/v1/account",
        ...opts,
      });
    },
    async callPlatformData({
      $,
      data,
      autoPoll = true,
      ...opts
    }) {
      const idempotencyKey = `pd-${crypto.randomBytes(8)
        .toString("hex")}`;
      const response = await this._makeRequest({
        $,
        method: "POST",
        path: "/api/v1/social",
        data,
        idempotencyKey,
        ...opts,
      });
      if (!autoPoll) {
        return response;
      }
      return this._maybePoll({
        $,
        response,
      });
    },
    async runSearch({
      $,
      data,
      autoPoll = true,
      ...opts
    }) {
      const idempotencyKey = `pd-${crypto.randomBytes(8)
        .toString("hex")}`;
      const response = await this._makeRequest({
        $,
        method: "POST",
        path: "/api/v1/search",
        data,
        idempotencyKey,
        ...opts,
      });
      if (!autoPoll) {
        return response;
      }
      return this._maybePoll({
        $,
        response,
      });
    },
  },
};
