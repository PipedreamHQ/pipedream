import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "onomark",
  propDefinitions: {
    name: {
      type: "string",
      label: "Name",
      description: "The name to examine (minimum 2 characters). Example: `nike`",
    },
    countries: {
      type: "string[]",
      label: "Countries",
      description: "Registers to search. The US and EU registers are queried live; Canada, Singapore, Brazil, Chile, Colombia, Peru and Ecuador are answered from ONOMARK's own register databases, each with its own coverage note in the response. One charge per call, however many registers you pick. Example: `['US', 'EU']`",
      options: [
        {
          label: "Brazil",
          value: "BR",
        },
        {
          label: "Canada",
          value: "CA",
        },
        {
          label: "Chile",
          value: "CL",
        },
        {
          label: "Colombia",
          value: "CO",
        },
        {
          label: "Ecuador",
          value: "EC",
        },
        {
          label: "European Union",
          value: "EU",
        },
        {
          label: "Peru",
          value: "PE",
        },
        {
          label: "Singapore",
          value: "SG",
        },
        {
          label: "United States",
          value: "US",
        },
      ],
      default: [
        "US",
        "CA",
      ],
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum results to return. Example: `10`",
      optional: true,
      default: 10,
    },
    vatCountryCode: {
      type: "string",
      label: "VAT Country Code",
      description: "EU member state code of the VAT number to check. Example: `IE`",
    },
    vatNumber: {
      type: "string",
      label: "VAT Number",
      description: "The VAT number without the country prefix. Example: `6388047V`",
    },
    requesterCountryCode: {
      type: "string",
      label: "Requester Country Code",
      description: "Optional. Your own EU member state code. Provide it together with your requester VAT number to receive the official consultation number. Example: `ES`",
      optional: true,
    },
    requesterVatNumber: {
      type: "string",
      label: "Requester VAT Number",
      description: "Optional. Your own VAT number. It is only used when the Requester Country Code is also provided: VIES ignores a requester number without its country code, and rejects fictitious requester numbers. Example: `B87654321`",
      optional: true,
    },
    iban: {
      type: "string",
      label: "IBAN",
      description: "IBAN, with or without spaces. Example: `DE89 3704 0044 0532 0130 00`",
    },
    email: {
      type: "string",
      label: "Email",
      description: "Email address to check. Mailbox existence is never claimed. Example: `someone@example.com`",
    },
    usageId: {
      type: "string",
      label: "Usage ID",
      description: "The `usage_id` of one of your own calls, as returned by that call. It is the key used by the **Recover Result** and **Confirm Delivery** actions. Example: `3f8a1c2e-9b4d-4e5f-a6b7-c8d9e0f1a2b3`",
    },
  },
  methods: {
    _baseUrl() {
      return "https://vfhudshifrwdnjgppvpq.supabase.co/functions/v1/onomark-api-gateway";
    },
    _headers() {
      return {
        "Content-Type": "application/json",
        "x-api-key": this.$auth.api_key,
      };
    },
    _apiError(err) {
      const status = err?.response?.status;
      const code = err?.response?.data?.error ?? "unknown_error";
      const detail = status
        ? ` (HTTP ${status})`
        : "";
      return new Error(`ONOMARK API request failed${detail}: ${code}`);
    },
    async _makeRequest({
      $,
      path,
      data,
    }) {
      try {
        return await axios($, {
          method: "POST",
          url: `${this._baseUrl()}${path}`,
          headers: this._headers(),
          data,
        });
      } catch (err) {
        throw this._apiError(err);
      }
    },
    async _makeRequestWithStatus({
      $,
      path,
      data,
    }) {
      try {
        const response = await axios($, {
          method: "POST",
          url: `${this._baseUrl()}${path}`,
          headers: this._headers(),
          data,
          returnFullResponse: true,
        });
        return {
          status: response.status,
          data: response.data,
        };
      } catch (err) {
        if (err?.response) {
          return {
            status: err.response.status,
            data: err.response.data,
          };
        }
        throw this._apiError(err);
      }
    },
    /**
     * Search trademarks by name across up to nine registers.
     * @param {Object} opts - The request options
     * @param {Object} [opts.$] - The Pipedream step object
     * @param {Object} opts.data - Search body: `name`, `countries` and `limit`
     * @returns {Promise<Object>} The API envelope: `data` (verdict, matches and
     * risk explanation per register), `credits_charged`, `balance_after` and
     * `usage_id`
     */
    async searchTrademarks({
      $,
      data,
    }) {
      return this._makeRequest({
        $,
        path: "/v1/trademarks/search",
        data,
      });
    },
    /**
     * Start a trademark logo check (US or EU). The call charges 200 credits,
     * queues the comparison and answers with a `usage_id`; the full result is
     * collected with the **Recover Result** action.
     * @param {Object} opts - The request options
     * @param {Object} [opts.$] - The Pipedream step object
     * @param {Object} opts.data - Logo check body: `name`, `country` (`US` or
     * `EU`) and `logo` (base64 PNG, JPEG or WebP; a `data:` prefix is accepted)
     * @returns {Promise<Object>} The API envelope with the `usage_id` of the
     * queued check
     */
    async checkLogo({
      $,
      data,
    }) {
      return this._makeRequest({
        $,
        path: "/v1/trademarks/logo-check",
        data,
      });
    },
    /**
     * Recover the complete stored result of a charged call by its `usage_id`.
     * Free of charge, as many times as needed within the 7-day retention.
     * @param {Object} opts - The request options
     * @param {Object} [opts.$] - The Pipedream step object
     * @param {string} opts.usageId - The `usage_id` of the call to recover
     * @returns {Promise<Object>} The original response envelope, with
     * `recovered: true`
     */
    async recoverResult({
      $,
      usageId,
    }) {
      return this._makeRequest({
        $,
        path: "/v1/usage/recover",
        data: {
          usage_id: usageId,
        },
      });
    },
    /**
     * Recover a stored result without throwing on HTTP error statuses, so
     * callers can poll the delivery protocol (200 ready, 409 `in_progress` or
     * `not_deliverable`, 404 `usage_not_found`, 410 expired).
     * @param {Object} opts - The request options
     * @param {Object} [opts.$] - The Pipedream step object
     * @param {string} opts.usageId - The `usage_id` of the call to recover
     * @returns {Promise<Object>} An object with the HTTP `status` and the
     * response body in `data`
     */
    async recoverResultWithStatus({
      $,
      usageId,
    }) {
      return this._makeRequestWithStatus({
        $,
        path: "/v1/usage/recover",
        data: {
          usage_id: usageId,
        },
      });
    },
    /**
     * Confirm delivery of the result of a charged call. Free and idempotent.
     * @param {Object} opts - The request options
     * @param {Object} [opts.$] - The Pipedream step object
     * @param {string} opts.usageId - The `usage_id` of the call to confirm
     * @returns {Promise<Object>} The flat confirmation response: `usage_id`,
     * `delivery_status` and `already` — there is no wrapping envelope
     */
    async confirmDelivery({
      $,
      usageId,
    }) {
      return this._makeRequest({
        $,
        path: "/v1/usage/confirm",
        data: {
          usage_id: usageId,
        },
      });
    },
    /**
     * Look up a UK company by exact number or exact name, with persons with
     * significant control and live officers. Dissolved companies are not in
     * the register snapshot. Charges 50 credits.
     * @param {Object} opts - The request options
     * @param {Object} [opts.$] - The Pipedream step object
     * @param {Object} opts.data - Lookup body: `company_number` and/or `name`
     * (at least one; the number takes priority)
     * @returns {Promise<Object>} The API envelope with the company data
     */
    async lookupUkCompany({
      $,
      data,
    }) {
      return this._makeRequest({
        $,
        path: "/v1/companies/uk-lookup",
        data,
      });
    },
    /**
     * Check a document number and/or a name against Peru's five official
     * debarment and sanctions lists. A `no_match` verdict is a check against
     * those lists at their stated dates, not a general clearance. Charges 20
     * credits.
     * @param {Object} opts - The request options
     * @param {Object} [opts.$] - The Pipedream step object
     * @param {Object} opts.data - Check body: `document` (RUC or DNI) and/or
     * `name` (at least one)
     * @returns {Promise<Object>} The API envelope with the check verdict
     */
    async checkPeSanctions({
      $,
      data,
    }) {
      return this._makeRequest({
        $,
        path: "/v1/compliance/pe-sanctions",
        data,
      });
    },
    /**
     * Search Colombian public procurement processes by keyword, category
     * and/or department. The source publishes with a lag of about 4 days and
     * every answer states its `data_as_of`. Charges 20 credits.
     * @param {Object} opts - The request options
     * @param {Object} [opts.$] - The Pipedream step object
     * @param {Object} opts.data - Search body: `q`, `category`, `region`
     * (at least one) and `limit`
     * @returns {Promise<Object>} The API envelope with the matching processes
     */
    async searchCoTenders({
      $,
      data,
    }) {
      return this._makeRequest({
        $,
        path: "/v1/procurement/co-tenders",
        data,
      });
    },
    /**
     * Run the SME combined check: EU VAT number, IBAN and email validation
     * plus company data in one call. Charges 20 credits.
     * @param {Object} opts - The request options
     * @param {Object} [opts.$] - The Pipedream step object
     * @param {Object} opts.data - Bundle body: `vat` (an object with
     * `country_code` and `vat_number`), `iban` and `email`
     * @returns {Promise<Object>} The API envelope with the combined results
     */
    async runSmeCheck({
      $,
      data,
    }) {
      return this._makeRequest({
        $,
        path: "/v1/bundle/sme",
        data,
      });
    },
    /**
     * Validate an EU VAT number. Charges 1 credit.
     * @param {Object} opts - The request options
     * @param {Object} [opts.$] - The Pipedream step object
     * @param {Object} opts.data - Validation body: `country_code` and
     * `vat_number`, plus optional `requester_country_code` and
     * `requester_vat_number` to receive the official consultation number
     * @returns {Promise<Object>} The API envelope with the validation result
     */
    async validateVat({
      $,
      data,
    }) {
      return this._makeRequest({
        $,
        path: "/v1/validate/vat",
        data,
      });
    },
    /**
     * Validate an IBAN's structure. Charges 1 credit.
     * @param {Object} opts - The request options
     * @param {Object} [opts.$] - The Pipedream step object
     * @param {Object} opts.data - Validation body: `iban` (with or without
     * spaces)
     * @returns {Promise<Object>} The API envelope with the validation result
     */
    async validateIban({
      $,
      data,
    }) {
      return this._makeRequest({
        $,
        path: "/v1/validate/iban",
        data,
      });
    },
    /**
     * Check an email address's format and mail server. Mailbox existence is
     * never claimed. Charges 1 credit.
     * @param {Object} opts - The request options
     * @param {Object} [opts.$] - The Pipedream step object
     * @param {Object} opts.data - Validation body: `email`
     * @returns {Promise<Object>} The API envelope with the check result
     */
    async validateEmail({
      $,
      data,
    }) {
      return this._makeRequest({
        $,
        path: "/v1/validate/email",
        data,
      });
    },
  },
};
