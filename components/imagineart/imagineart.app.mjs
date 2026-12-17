import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "imagineart",
  propDefinitions: {
    prompt: {
      type: "string",
      label: "Prompt",
      description: "What to create, up to 2,000 characters, e.g. `A red convertible above Cinque Terre at golden hour`.",
    },
    aspectRatio: {
      type: "string",
      label: "Aspect Ratio",
      description: "The shape of the output image, e.g. `16:9`. Leave empty to use the model default.",
      options: [
        "1:1",
        "9:16",
        "16:9",
        "4:3",
        "3:4",
        "2:3",
        "3:2",
        "21:9",
        "4:5",
        "5:4",
        "1:3",
        "3:1",
      ],
      optional: true,
    },
    generationId: {
      type: "string",
      label: "Generation ID",
      description: "The `id` returned by **Generate Image**, **Edit Image** or **Generate Frame Video** when the generation was started, e.g. `9e9f558c-4b4e-40fd-b67e-8617906c2cd1`.",
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.imagine.art/v1";
    },
    _headers() {
      return {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "Content-Type": "application/json",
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
    _generate({
      path, model, input, ...opts
    }) {
      const definedInput = Object.fromEntries(
        Object.entries(input).filter(([
          , value,
        ]) => value !== undefined),
      );
      return this._makeRequest({
        path,
        method: "POST",
        data: {
          model,
          input: definedInput,
        },
        ...opts,
      });
    },
    generateImage(args = {}) {
      return this._generate({
        path: "/image/generate",
        ...args,
      });
    },
    generateVideo(args = {}) {
      return this._generate({
        path: "/video/generate",
        ...args,
      });
    },
    getGenerationStatus({
      generationId, ...opts
    }) {
      return this._makeRequest({
        path: `/generations/${encodeURIComponent(generationId)}/status`,
        ...opts,
      });
    },
  },
};
