import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "zambo",
  propDefinitions: {
    receiptId: {
      type: "string",
      label: "Receipt ID",
      description:
        "The AER-1 receipt ID to look up, for example 91e376b1-37f4-4c5b-a93e-5497da7410ce. Receipt IDs appear in every Zambo job result and on the receipt's public page at zambo.dev.",
    },
  },
  methods: {
    _baseUrl() {
      return "https://zambo.dev";
    },
    async _makeRequest({ $ = this, path, ...opts }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        ...opts,
      });
    },
    // Receipt verification is public: no key, no account, no auth.
    // Zambo checks the saved record behind the receipt and reports
    // whether it still matches what was issued.
    async verifyReceipt({ $, receiptId }) {
      return this._makeRequest({
        $,
        path: `/api/v2/receipt/${encodeURIComponent(receiptId)}/verify`,
      });
    },
    async getReceipt({ $, receiptId }) {
      return this._makeRequest({
        $,
        path: `/api/receipt/${encodeURIComponent(receiptId)}`,
      });
    },
  },
};
