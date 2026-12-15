import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "baltic_firms",
  propDefinitions: {
    country: {
      type: "string",
      label: "Country",
      description: "Country where the company is registered: `lt` (Lithuania), `lv` (Latvia) or `ee` (Estonia).",
      options: [
        {
          label: "Lithuania",
          value: "lt",
        },
        {
          label: "Latvia",
          value: "lv",
        },
        {
          label: "Estonia",
          value: "ee",
        },
      ],
    },
    registrationCode: {
      type: "string",
      label: "Registration Code",
      description: "The company code from the national register, for example `10234957` for an Estonian company. Use the **Search Companies** action to find it.",
    },
  },
  methods: {
    _baseUrl() {
      return "https://www.balticfirms.eu/api/v1";
    },
    _headers() {
      return {
        "X-API-Key": this.$auth.api_key,
        "Accept": "application/json",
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
    searchCompanies(opts = {}) {
      return this._makeRequest({
        path: "/companies",
        ...opts,
      });
    },
    getCompany({
      country, registrationCode, ...opts
    }) {
      return this._makeRequest({
        path: `/companies/${encodeURIComponent(country)}/${encodeURIComponent(registrationCode)}`,
        ...opts,
      });
    },
  },
};
