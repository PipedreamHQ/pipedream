import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "zerobounce",
  propDefinitions: {
    email: {
      type: "string",
      label: "Email",
      description: "The email address, e.g. `valid@example.com`. ZeroBounce's sandbox addresses (such as `valid@example.com` or `invalid@example.com`) return fixed results without using credits.",
    },
    fileId: {
      type: "string",
      label: "File ID",
      description: "The `file_id` returned when the file was sent for validation. It is also shown on your ZeroBounce **Validate** tab, under **Results**, next to each file name.",
    },
    domain: {
      type: "string",
      label: "Domain",
      description: "The email domain, e.g. `example.com`. Provide either **Domain** or **Company Name**.",
      optional: true,
    },
    companyName: {
      type: "string",
      label: "Company Name",
      description: "The company name, e.g. `Example Inc`. Provide either **Domain** or **Company Name**.",
      optional: true,
    },
    activityData: {
      type: "boolean",
      label: "Activity Data",
      description: "If `true`, appends when the address was last active (`active_in_days`, `active_first_seen`)",
      optional: true,
    },
    verifyPlus: {
      type: "boolean",
      label: "Verify+",
      description: "If `true`, uses Verify+ for this request, overriding your account setting",
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.zerobounce.net/v2";
    },
    _bulkUrl() {
      return "https://bulkapi.zerobounce.net/v2";
    },
    // ZeroBounce answers many failures (invalid key, no credits, missing file) with
    // HTTP 200 and an error body, and the property differs by endpoint.
    _errorMessage(data) {
      if (!data || typeof data !== "object" || Array.isArray(data) || Buffer.isBuffer(data)) {
        return null;
      }
      const message = data.error || data.Error || data.error_message;
      if (message) {
        return message;
      }
      if ([
        false,
        "false",
        "False",
      ].includes(data.success) && data.message) {
        return [].concat(data.message).join(" ");
      }
      const keys = Object.keys(data);
      if (keys.length === 1 && keys[0] === "Message") {
        return data.Message;
      }
      return null;
    },
    async _makeRequest(opts = {}) {
      const {
        $ = this,
        path,
        url,
        params,
        ...otherOpts
      } = opts;
      const response = await axios($, {
        ...otherOpts,
        url: url || `${this._baseUrl()}${path}`,
        params: {
          ...params,
          api_key: this.$auth.api_key,
        },
      });
      const message = this._errorMessage(response);
      if (message) {
        throw new Error(`ZeroBounce: ${message}`);
      }
      return response;
    },
    getCredits(opts = {}) {
      return this._makeRequest({
        path: "/getcredits",
        ...opts,
      });
    },
    getApiUsage(opts = {}) {
      return this._makeRequest({
        path: "/getapiusage",
        ...opts,
      });
    },
    validateEmail(opts = {}) {
      return this._makeRequest({
        path: "/validate",
        ...opts,
      });
    },
    validateEmailsBatch({
      data, ...opts
    } = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/validatebatch",
        // The batch endpoint reads the key from the JSON body.
        data: {
          ...data,
          api_key: this.$auth.api_key,
        },
        ...opts,
      });
    },
    getReliabilityScore(opts = {}) {
      return this._makeRequest({
        path: "/scoring",
        ...opts,
      });
    },
    getActivityData(opts = {}) {
      return this._makeRequest({
        path: "/activity",
        ...opts,
      });
    },
    guessFormat(opts = {}) {
      return this._makeRequest({
        path: "/guessformat",
        ...opts,
      });
    },
    getFileStatus(opts = {}) {
      return this._makeRequest({
        url: `${this._bulkUrl()}/filestatus`,
        ...opts,
      });
    },
    validateEmailsInFile(opts = {}) {
      return this._makeRequest({
        method: "POST",
        url: `${this._bulkUrl()}/sendfile`,
        ...opts,
      });
    },
    getResultsFile(opts = {}) {
      return this._makeRequest({
        url: `${this._bulkUrl()}/getfile`,
        ...opts,
      });
    },
  },
};
