import {
  axios, ConfigurationError,
} from "@pipedream/platform";

export default {
  type: "app",
  app: "proxycurl",
  propDefinitions: {},
  methods: {
    _getApiKey() {
      const key = `${this.$auth.api_key ?? ""}`.trim();
      // Keys made for Proxycurl belong to its successor, NinjaPear, so they are never sent to this API.
      if (!key.startsWith("sk_sift_")) {
        throw new ConfigurationError("Proxycurl closed in July 2025, so its keys no longer work here and yours was not sent. Create a key at https://peoplesearch.im/developers and reconnect your account with it.");
      }
      return key;
    },
    _getBaseUrl() {
      return "https://peoplesearch.im/api/proxycurl/api";
    },
    _getHeaders() {
      return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this._getApiKey()}`,
      };
    },
    async _makeHttpRequest(opts = {}, ctx = this) {
      const axiosOpts = {
        ...opts,
        url: this._getBaseUrl() + opts.path,
        headers: this._getHeaders(),
      };
      return axios(ctx, axiosOpts);
    },
    async retrieveCompanyMetadataFromLinkedin(params, $) {
      return this._makeHttpRequest({
        method: "GET",
        path: "/linkedin/company",
        params,
      }, $);
    },
    async findSocialMediaProfilesFromEmail(params, $) {
      return this._makeHttpRequest({
        method: "GET",
        path: "/linkedin/profile/resolve/email",
        params,
      }, $);
    },
    async lookupEmailFromLinkedinProfile(params, $) {
      return this._makeHttpRequest({
        method: "GET",
        path: "/linkedin/profile/email",
        params,
      }, $);
    },
  },
};
