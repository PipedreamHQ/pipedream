import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "nexapilot",
  propDefinitions: {
    customerId: {
      type: "string",
      label: "Customer ID",
      description: "The UUID of the customer in NexaPilot",
      async options({ page }) {
        const limit = 100;
        const { data } = await this.listCustomers({
          params: {
            limit,
            offset: page * limit,
          },
        });
        return (data || []).map(({
          id, name, company, email,
        }) => ({
          label: company
            ? `${name} (${company})`
            : email
              ? `${name} (${email})`
              : name,
          value: id,
        }));
      },
    },
    invoiceId: {
      type: "string",
      label: "Invoice ID",
      description: "The UUID of the invoice in NexaPilot",
      async options({ page }) {
        const limit = 100;
        const { data } = await this.listInvoices({
          params: {
            limit,
            offset: page * limit,
          },
        });
        return (data || []).map(({
          id, number, balance, currency, computed_status: status,
        }) => ({
          label: `${number} — ${balance} ${currency} (${status})`,
          value: id,
        }));
      },
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of records to return (1–1000)",
      min: 1,
      max: 1000,
      default: 100,
      optional: true,
    },
    offset: {
      type: "integer",
      label: "Offset",
      description: "Number of records to skip for pagination (0–1000000)",
      min: 0,
      max: 1000000,
      default: 0,
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return "https://hynulduftdkfukmviljj.supabase.co/functions/v1/api";
    },
    _headers() {
      return {
        Authorization: `Bearer ${this.$auth.api_key}`,
        Accept: "application/json",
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
    listCustomers(opts = {}) {
      return this._makeRequest({
        path: "/v1/customers",
        ...opts,
      });
    },
    createCustomer(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/customers",
        ...opts,
      });
    },
    listInvoices(opts = {}) {
      return this._makeRequest({
        path: "/v1/invoices",
        ...opts,
      });
    },
    createInvoice(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/invoices",
        ...opts,
      });
    },
    recordPayment(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/payments",
        ...opts,
      });
    },
    listPaymentPromises(opts = {}) {
      return this._makeRequest({
        path: "/v1/promises",
        ...opts,
      });
    },
  },
};
