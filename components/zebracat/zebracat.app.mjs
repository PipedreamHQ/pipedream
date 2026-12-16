import { axios } from "@pipedream/platform";
import constants from "./common/constants.mjs";

export default {
  type: "app",
  app: "zebracat",
  propDefinitions: {
    videoId: {
      type: "string",
      label: "Video ID",
      description: "The ID of the video, e.g. `6f1c0d2e9b8a4c7d8e9f0a1b2c3d4e5f`. Use **Create Video** to get a new one (the `task_id` field), or **List Videos** to find an existing one.",
      async options({ page }) {
        const { videos = [] } = await this.listVideos({
          params: {
            limit: constants.PAGE_SIZE,
            offset: page * constants.PAGE_SIZE,
          },
        });
        return videos.map(({
          task_id: value, status, created_at: createdAt,
        }) => ({
          value,
          label: `${createdAt?.slice(0, 10) ?? ""} ${status} ${value}`.trim(),
        }));
      },
    },
    brief: {
      type: "string",
      label: "Brief",
      description: "What the video is about: an idea, your full script, or a link to an article or product page, e.g. `How bees make honey, for curious kids` or `https://example.com/blog/post`. Set **Input Kind** to match.",
    },
    inputKind: {
      type: "string",
      label: "Input Kind",
      description: "What the brief is, e.g. `idea`. `idea` lets Zebracat write the script, `script` keeps your words as the voiceover, `url` reads the page at the link.",
      options: constants.INPUT_KINDS,
      default: "idea",
    },
    mediaType: {
      type: "string",
      label: "Video Type",
      description: "The kind of footage, e.g. `ai_video`. The options list the types your plan can use; **List Video Types** returns the full list. Leave empty to let Zebracat choose.",
      optional: true,
      async options() {
        const { types = [] } = await this.listVideoTypes();
        return types
          .filter(({ available }) => available !== false)
          .map(({
            media_type: value, label, paid_only: paidOnly,
          }) => ({
            value,
            label: paidOnly
              ? `${label ?? value} (paid plans)`
              : label ?? value,
          }));
      },
    },
    aspect: {
      type: "string",
      label: "Shape",
      description: "The video's shape, e.g. `vertical` (9:16 for TikTok, Reels and Shorts). Defaults to `vertical`.",
      options: constants.ASPECTS,
      optional: true,
    },
    seconds: {
      type: "integer",
      label: "Length (Seconds)",
      description: "About how long the video should be, in seconds, e.g. `30`. Defaults to `30`.",
      min: 5,
      optional: true,
    },
    language: {
      type: "string",
      label: "Spoken Language",
      description: "The language of the voiceover and captions, e.g. `english`. Defaults to the brief's language.",
      optional: true,
      async options() {
        const languages = await this.listLanguages();
        const names = new Set(Object.values(languages ?? {})
          .map(({ language }) => language)
          .filter(Boolean));
        return [
          ...names,
        ].sort();
      },
    },
    quality: {
      type: "string",
      label: "Quality",
      description: "Speed against finish, e.g. `balanced`. `quick` is the fastest, `cinematic` the most polished.",
      options: constants.QUALITIES,
      optional: true,
    },
  },
  methods: {
    _makeRequest({
      $ = this, headers, ...opts
    }) {
      return axios($, {
        baseURL: constants.BASE_URL,
        headers: {
          "X-API-KEY": this.$auth.api_key,
          ...headers,
        },
        ...opts,
      });
    },
    createVideo(opts = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/videos",
        ...opts,
      });
    },
    getVideo({
      videoId, ...opts
    }) {
      return this._makeRequest({
        url: `/videos/${videoId}`,
        ...opts,
      });
    },
    listVideos(opts = {}) {
      return this._makeRequest({
        url: "/videos",
        ...opts,
      });
    },
    getQuote({
      videoId, ...opts
    }) {
      return this._makeRequest({
        url: `/videos/${videoId}/quote`,
        ...opts,
      });
    },
    generateVideo({
      videoId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        url: `/videos/${videoId}/generate`,
        ...opts,
      });
    },
    listVideoTypes(opts = {}) {
      return this._makeRequest({
        url: "/video/types",
        ...opts,
      });
    },
    listLanguages(opts = {}) {
      return this._makeRequest({
        url: "/video/languages",
        ...opts,
      });
    },
    createWebhook(opts = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/webhooks",
        ...opts,
      });
    },
    deleteWebhook({
      webhookId, ...opts
    }) {
      return this._makeRequest({
        method: "DELETE",
        url: `/webhooks/${webhookId}`,
        ...opts,
      });
    },
  },
};
