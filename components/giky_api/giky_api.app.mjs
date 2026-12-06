import { axios } from "@pipedream/platform";

export const OPERATIONS = [
  "text-to-image",
  "image-to-image",
  "text-to-video",
  "image-to-video",
];

export default {
  type: "app",
  app: "giky_api",
  propDefinitions: {
    operation: {
      type: "string",
      label: "Operation",
      description: "The image or video operation to shortlist.",
      options: OPERATIONS,
    },
  },
  methods: {
    /**
     * Fetch the anonymous catalog. No API key or generation credits are used.
     *
     * @param {object} $ - The Pipedream step context.
     * @returns {Promise<object>} The public pricing catalog.
     */
    async listCatalog($) {
      try {
        return await axios($, {
          url: "https://gikyapi.com/api/catalog",
          method: "GET",
          timeout: 10000,
          maxRedirects: 0,
          maxContentLength: 2_000_000,
        });
      } catch (error) {
        const status = error.response?.status;
        if (status === 429) {
          throw new Error("The Giky API public catalog is rate-limited. Try again later.");
        }
        if (status) {
          throw new Error(`The Giky API public catalog returned HTTP ${status}.`);
        }
        throw new Error("Could not reach the Giky API public catalog.");
      }
    },
  },
};
