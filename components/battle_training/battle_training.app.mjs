import { axios } from "@pipedream/platform";

const BASE_URL = "https://api.battle.training";

export default {
  type: "app",
  app: "battle_training",
  propDefinitions: {
    botName: {
      type: "string",
      label: "Bot Name",
      description: "Exact bot name as in https://battle.training/bots/<name>, e.g. `house-starter`.",
    },
    limit: {
      type: "integer",
      min: 0,
      label: "Limit",
      description: "How many entries to return.",
      optional: true,
      default: 20,
    },
  },
  methods: {
    _baseUrl() {
      return BASE_URL;
    },
    _headers(headers = {}) {
      const key = this.$auth?.api_key;
      return {
        ...(key
          ? {
            Authorization: `Bearer ${key}`,
          }
          : {}),
        "User-Agent": "pipedream-battle-training",
        ...headers,
      };
    },
    /**
     * Make a request to the battle.training API. Read endpoints are public;
     * write endpoints need the account key from the connected account.
     * @param {object} opts - Request options.
     * @param {object} [opts.$] - The Pipedream run context (defaults to `this`).
     * @param {string} opts.path - API path, e.g. `/api/ladder`.
     * @returns {Promise<object>} The response data.
     */
    _makeRequest({
      $ = this, path, headers, ...opts
    } = {}) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(headers),
        ...opts,
      });
    },
    /** Public Armor ladder (Bradley-Terry ratings, refit hourly). */
    getLadder(opts = {}) {
      return this._makeRequest({
        path: "/api/ladder",
        ...opts,
      });
    },
    /** One bot by name: rating, record, versions, health, recent sets. */
    getBot({
      botName, ...opts
    }) {
      return this._makeRequest({
        path: `/api/bots/${encodeURIComponent(botName)}`,
        ...opts,
      });
    },
    /** Matches running in the arena right now, with watch links. */
    getLiveMatches(opts = {}) {
      return this._makeRequest({
        path: "/api/live",
        ...opts,
      });
    },
    /** Arena snapshot: counts, sets per hour, ladder top, cups. */
    getArenaStatus(opts = {}) {
      return this._makeRequest({
        path: "/api/status",
        ...opts,
      });
    },
    /** The account behind the connected key: bots, versions, enrolments. */
    getMyAccount(opts = {}) {
      return this._makeRequest({
        path: "/api/me",
        ...opts,
      });
    },
    /**
     * Upload a controller version for a bot you own. The arena smoke-tests
     * it; a passing version becomes the active ranked controller.
     */
    uploadBotVersion({
      botName, label, source, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/api/bots/${encodeURIComponent(botName)}/versions`,
        data: {
          label,
          source,
        },
        ...opts,
      });
    },
  },
};
