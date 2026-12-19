import { axios } from "@pipedream/platform";
import { FEED_SAMPLES } from "./common/constants.mjs";

export default {
  type: "app",
  app: "listingrail",
  propDefinitions: {
    source: {
      type: "string",
      label: "Portal Source",
      description: "The portal source key, e.g. `rightmove`, `zillow-rentals` or `idealista`. Use **List Sources** to see all 24 available sources with their countries and accepted kinds.",
      async options() {
        const { sources } = await this.listSources();
        return sources.map(({
          source, countries, kinds,
        }) => ({
          label: `${source} (${countries.join(", ")}, ${kinds.join("/")})`,
          value: source,
        }));
      },
    },
    sampleSource: {
      type: "string",
      label: "Sample Portal",
      description: "The portal sample key, e.g. `rightmove`, `zillow-rentals` or `idealista`. Each sample has 25 normalized rows in the same 23-column schema.",
      options: FEED_SAMPLES,
    },
    location: {
      type: "string",
      label: "Location",
      description: "The location to search or monitor, e.g. `Austin, TX`, `Manchester` or `Lisboa`. Use **List Sources** to see the location format each portal expects.",
    },
    listingType: {
      type: "string",
      label: "Listing Type",
      description: "The listing type to return, e.g. `rent` or `sale`. Leave blank to use the portal default.",
      optional: true,
      options: [
        "rent",
        "sale",
      ],
    },
    minPrice: {
      type: "integer",
      label: "Minimum Price",
      description: "The minimum listing price in the portal currency, e.g. `1000`.",
      optional: true,
      min: 0,
    },
    maxPrice: {
      type: "integer",
      label: "Maximum Price",
      description: "The maximum listing price in the portal currency, e.g. `2500`.",
      optional: true,
      min: 0,
    },
    minBeds: {
      type: "integer",
      label: "Minimum Bedrooms",
      description: "The minimum number of bedrooms, e.g. `2`.",
      optional: true,
      min: 0,
    },
    maxListings: {
      type: "integer",
      label: "Maximum Listings",
      description: "Maximum listings to return, e.g. `20`. Defaults to `10`; each returned listing uses 1 credit and a free key includes 250 credits per month.",
      optional: true,
      min: 1,
      max: 500,
      default: 10,
    },
    monitorLimit: {
      type: "integer",
      label: "Listings Per Check",
      description: "Maximum listings each daily monitor check reads, e.g. `100`. Defaults to `50`; each listing read uses 1 credit except on the Feed plan.",
      optional: true,
      min: 1,
      max: 500,
      default: 50,
    },
    monitorId: {
      type: "string",
      label: "Monitor ID",
      description: "The numeric ID of a Listingrail monitor, e.g. `1`. Use **List Monitors** to find monitor IDs.",
      async options() {
        const { monitors } = await this.listMonitors();
        return monitors.map((monitor) => ({
          label: `#${monitor.id} ${monitor.source} in ${monitor.location}`,
          value: String(monitor.id),
        }));
      },
    },
  },
  methods: {
    _baseUrl() {
      return "https://listingrail.com";
    },
    _headers() {
      return {
        Authorization: `Bearer ${this.$auth.api_key}`,
        Accept: "application/json",
      };
    },
    _makeRequest({
      $ = this, ...args
    } = {}) {
      return axios($, {
        baseURL: this._baseUrl(),
        headers: this._headers(),
        ...args,
      });
    },
    listSources(args = {}) {
      return this._makeRequest({
        url: "/v1/sources",
        ...args,
      });
    },
    searchListings(args = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/v1/listings/search",
        ...args,
      });
    },
    getFeedSample({
      source, ...args
    } = {}) {
      return this._makeRequest({
        url: `/feeds/samples/${source}.json`,
        ...args,
      });
    },
    getAccountUsage(args = {}) {
      return this._makeRequest({
        url: "/v1/usage",
        ...args,
      });
    },
    listMonitors(args = {}) {
      return this._makeRequest({
        url: "/v1/monitors",
        ...args,
      });
    },
    createMonitor(args = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/v1/monitors",
        ...args,
      });
    },
    getMonitorChanges({
      monitorId, ...args
    } = {}) {
      return this._makeRequest({
        url: `/v1/monitors/${monitorId}/changes`,
        ...args,
      });
    },
    deleteMonitor({
      monitorId, ...args
    } = {}) {
      return this._makeRequest({
        method: "DELETE",
        url: `/v1/monitors/${monitorId}`,
        ...args,
      });
    },
  },
};
