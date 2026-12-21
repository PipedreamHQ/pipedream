import { axios } from "@pipedream/platform";
import { LIMIT } from "./common/constants.mjs";

export default {
  type: "app",
  app: "icypeas",
  propDefinitions: {
    domainOrCompany: {
      type: "string",
      label: "Domain Or Company",
      description: "The domain or the company name you want to scan.",
    },
    email: {
      type: "string",
      label: "Email",
      description: "The specific email to be verified.",
    },
    firstname: {
      type: "string",
      label: "First Name",
      description: "The first name of the person, e.g. `Jane`. Can be empty if a last name is set.",
    },
    lastname: {
      type: "string",
      label: "Last Name",
      description: "The last name of the person, e.g. `Doe`. Can be empty if a first name is set.",
    },
    _id: {
      type: "string",
      label: "Search Instance ID",
      description: "The identifier of the specific search instance.",
      async options({ prevContext: { page } }) {
        const data = {
          next: true,
          limit: LIMIT,
        };
        if (page) {
          data.sorts = page;
        }
        const {
          items, sorts,
        } = await this.retrieveSingleSearchResult({
          data,
        });

        return {
          options: items.map(({
            _id: value, results,
          }) => ({
            label: results.emails[0]?.email || value,
            value,
          })),
          context: {
            page: sorts,
          },
        };
      },
    },
  },
  methods: {
    _baseUrl() {
      return "https://app.icypeas.com/api";
    },
    _headers() {
      return {
        "Content-Type": "application/json",
        "Authorization": `${this.$auth.api_key}`,
      };
    },
    _makeRequest({
      $ = this, path, ...otherOpts
    }) {
      return axios($, {
        ...otherOpts,
        url: this._baseUrl() + path,
        headers: this._headers(),
      });
    },
    domainSearch(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/domain-search",
        ...opts,
      });
    },
    verifyEmail(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/email-verification",
        ...opts,
      });
    },
    emailSearch(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/email-search",
        ...opts,
      });
    },
    phoneSearch(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/sync/phone-search",
        ...opts,
      });
    },
    bulkPhoneSearch({
      data, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: "/sync/bulk-search",
        data: {
          type: "phone-search",
          ...data,
        },
        ...opts,
      });
    },
    throwIfUnsuccessful(response) {
      if (response?.success !== false) {
        return;
      }
      const errors = response.validationErrors;
      if (errors?.length) {
        const details = errors
          .map(({
            field, humanReadableMessage, message,
          }) => `${field}: ${humanReadableMessage || message}`)
          .join("; ");
        throw new Error(`Icypeas rejected the request: ${details}`);
      }
      throw new Error("Icypeas could not run the search. Nothing was charged, you can retry.");
    },
    getMe() {
      return this._makeRequest({
        method: "POST",
        path: "/a/actions/subscription-information",
        data: {
          "email": this.$auth.email,
        },
      });
    },
    async retrieveSingleSearchResult({
      data, ...opts
    }) {
      const { userId } = await this.getMe();

      return this._makeRequest({
        method: "POST",
        path: "/bulk-single-searchs/read",
        data: {
          ...data,
          user: userId,
          mode: "single",
        },
        ...opts,
      });
    },
    async *paginate({
      fn, data = {}, maxResults = null, ...opts
    }) {
      let hasMore = false;
      let count = 0;
      let page = null;

      do {
        if (page) {
          data.sorts = page;
        }
        const {
          items,
          sorts,
        } = await fn({
          data,
          ...opts,
        });
        for (const d of items) {
          yield d;

          if (maxResults && ++count === maxResults) {
            return count;
          }
        }
        page = sorts;

        hasMore = items.length;

      } while (hasMore);
    },
  },
};
