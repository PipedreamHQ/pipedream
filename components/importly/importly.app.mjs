import { axios, ConfigurationError } from "@pipedream/platform";

export default {
  type: "app",
  app: "importly",
  propDefinitions: {
    url: {
      type: "string",
      label: "URL",
      description: "Public page URL of the video or audio, e.g. a YouTube, TikTok, X, Instagram or podcast episode link.",
    },
    videoQuality: {
      type: "string",
      label: "Video Quality",
      description: "Highest video resolution to download, measured on the shorter side of the frame. Importly picks the best stream at or below it.",
      options: [
        "lowest",
        "144p",
        "240p",
        "360p",
        "480p",
        "720p",
        "1080p",
        "1440p",
        "2160p",
        "best",
      ],
      optional: true,
    },
    audioFormat: {
      type: "string",
      label: "Audio Format",
      description: "For audio-only imports (**Include Video** off): the format of the file you get. `original` is the source's own audio with no re-encode (fastest).",
      options: [
        "original",
        "mp3",
        "m4a",
        "opus",
        "wav",
        "flac",
      ],
      optional: true,
    },
    transcriptMode: {
      type: "string",
      label: "Transcript Source",
      description: "Where the transcript comes from. `auto` uses the media's captions and falls back to speech-to-text when it has none. `captions` never runs speech-to-text. `ai` always runs speech-to-text.",
      options: [
        "auto",
        "captions",
        "ai",
      ],
      optional: true,
    },
    language: {
      type: "string",
      label: "Language",
      description: "Spoken language code, e.g. `en` or `pt-BR`. It picks the caption track and the speech-to-text language. Leave it out to detect the language automatically.",
      optional: true,
    },
    maxCostDollars: {
      type: "string",
      label: "Max Cost (USD)",
      description: "The most this request may cost, in dollars (e.g. `0.50`). If it would cost more, the job fails instead of running. Useful for links your own users submit.",
      optional: true,
    },
    waitForCompletion: {
      type: "boolean",
      label: "Wait For Completion",
      description: "Poll the job until it finishes and return the result. Turn this off to return the `jobId` right away and check the status yourself later.",
      optional: true,
      default: true,
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.importly.io";
    },
    parseMaxCost(value) {
      if (value === undefined || value === null || `${value}`.trim() === "") {
        return undefined;
      }
      const n = Number(`${value}`.trim());
      if (!Number.isFinite(n) || n < 0) {
        throw new ConfigurationError(`Max Cost (USD) must be a non-negative number like 0.50 - got "${value}".`);
      }
      return n;
    },
    _headers() {
      return {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "Content-Type": "application/json",
      };
    },
    async _makeRequest({
      $ = this, method = "GET", path, ...opts
    }) {
      const response = await axios($, {
        url: `${this._baseUrl()}${path}`,
        method,
        headers: this._headers(),
        ...opts,
      });
      if (response && response.success === false) {
        throw new Error(`${response.code || "ERROR"}: ${response.error || "Importly request failed"}`);
      }
      return response.data;
    },
    startJob({
      path, data, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path,
        data,
        ...opts,
      });
    },
    getStatus({
      path, jobId, ...opts
    }) {
      return this._makeRequest({
        path: `${path}/status`,
        params: {
          id: jobId,
        },
        ...opts,
      });
    },
    async runJob({
      $, path, data, waitForCompletion = true, maxWaitSeconds = 290, pollIntervalMs = 3000,
    }) {
      let job = await this.startJob({
        $,
        path,
        data,
      });
      if (!waitForCompletion) {
        return job;
      }
      const deadline = Date.now() + (maxWaitSeconds * 1000);
      while (job.status !== "completed" && job.status !== "failed" && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
        job = await this.getStatus({
          $,
          path,
          jobId: job.jobId,
        });
      }
      if (job.status === "failed") {
        throw new Error(`Importly job ${job.jobId} failed: ${job.message || job.code || "unknown error"}`);
      }
      if (job.status !== "completed") {
        throw new Error(`Importly job ${job.jobId} did not finish within ${maxWaitSeconds}s (status: ${job.status}). Turn off "Wait For Completion" to get the job id back and poll it yourself.`);
      }
      return job;
    },
  },
};
