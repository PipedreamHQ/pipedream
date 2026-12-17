import { axios } from "@pipedream/platform";
import { randomUUID } from "crypto";
import constants from "./common/constants.mjs";

export default {
  type: "app",
  app: "proxy_monster",
  propDefinitions: {
    serviceId: {
      type: "string",
      label: "Service",
      description: "The proxy service to use",
      async options({ prevContext }) {
        const {
          data, next_cursor: cursor,
        } = await this.listServices({
          params: {
            limit: 100,
            cursor: prevContext?.cursor,
          },
        });
        return {
          options: data.map((service) => ({
            label: `${service.label || service.product} (${service.status}) - ${service.id}`,
            value: service.id,
          })),
          context: {
            cursor,
          },
        };
      },
    },
    product: {
      type: "string",
      label: "Product",
      description: "The proxy product",
      options: constants.PRODUCTS,
    },
    gb: {
      type: "integer",
      label: "Traffic (GB)",
      description: "`residential`: traffic in GB (never expires)",
      min: 1,
      max: 100000,
      optional: true,
    },
    mbps: {
      type: "integer",
      label: "Speed (Mbps)",
      description: "`unlimited`: speed in Mbps. **List Products** gives the speeds on offer.",
      optional: true,
    },
    days: {
      type: "integer",
      label: "Days",
      description: "`unlimited`: 1, 7, 30 or 60 days, or 0 for a 1-hour plan (200 Mbps only). `rotating_datacenter`: 1, 7 or 30 days.",
      optional: true,
    },
    quantity: {
      type: "integer",
      label: "Number of IPs",
      description: "`isp` / `datacenter`: number of IPs",
      min: 1,
      max: 10000,
      optional: true,
    },
    country: {
      type: "string",
      label: "Country",
      description: "`isp` / `datacenter`: ISO 3166-1 alpha-2 country code (`GB`, not `UK`). ISP: DE, ES, FR, GB, HK, IL, IT, NL, PL, SG, UA, US. Datacenter: CA, DE, FR, GB, NL, US.",
      optional: true,
    },
    threads: {
      type: "integer",
      label: "Threads",
      description: "`ipv6`: number of threads",
      min: 1,
      max: 100000,
      optional: true,
    },
    months: {
      type: "integer",
      label: "Months",
      description: "`isp` (1-24), `datacenter` (1-12), `ipv6` (1-12): duration in months. Defaults to 1.",
      min: 1,
      max: 24,
      optional: true,
    },
    promoCode: {
      type: "string",
      label: "Promo Code",
      description: "Optional promo code",
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return "https://dashboard.proxy.monster/api/v1";
    },
    _headers(headers = {}) {
      return {
        "Authorization": `Bearer ${this.$auth.api_token}`,
        "Accept": "application/json",
        ...headers,
      };
    },
    _makeRequest({
      $ = this, path, headers, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(headers),
        ...opts,
      });
    },
    _spend({
      idempotencyKey, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        headers: {
          "Idempotency-Key": idempotencyKey || randomUUID(),
        },
        ...opts,
      });
    },
    buildOrderSpec({
      product, gb, mbps, days, quantity, country, threads, months,
    }) {
      return Object.fromEntries(Object.entries({
        product,
        gb,
        mbps,
        days,
        quantity,
        country: country?.toUpperCase(),
        threads,
        months,
      }).filter(([
        , value,
      ]) => value !== undefined && value !== null && value !== ""));
    },
    getAccount(opts = {}) {
      return this._makeRequest({
        path: "/account",
        ...opts,
      });
    },
    getBalance(opts = {}) {
      return this._makeRequest({
        path: "/account/balance",
        ...opts,
      });
    },
    listProducts(opts = {}) {
      return this._makeRequest({
        path: "/products",
        ...opts,
      });
    },
    createQuote(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/quotes",
        ...opts,
      });
    },
    createOrder(opts = {}) {
      return this._spend({
        path: "/orders",
        ...opts,
      });
    },
    listServices(opts = {}) {
      return this._makeRequest({
        path: "/services",
        ...opts,
      });
    },
    getProxyList({
      serviceId, ...opts
    }) {
      return this._makeRequest({
        path: `/services/${encodeURIComponent(serviceId)}/proxy-list`,
        ...opts,
      });
    },
    getServiceUsage({
      serviceId, ...opts
    }) {
      return this._makeRequest({
        path: `/services/${encodeURIComponent(serviceId)}/usage`,
        ...opts,
      });
    },
  },
};
