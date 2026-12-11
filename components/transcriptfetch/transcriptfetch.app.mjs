import { axios } from "@pipedream/platform";
import {
  API_BASE_URL,
  JOB_ID_PATTERN,
  JOB_POLL_MS,
  JOB_WAIT_MS,
  REQUEST_TIMEOUT_MS,
} from "./common/constants.mjs";

export default {
  type: "app",
  app: "transcriptfetch",
  propDefinitions: {
    video: {
      type: "string",
      label: "Video",
      description: "A YouTube, TikTok or Instagram video URL, a direct media file URL (mp4, mp3, wav and so on), or an 11-character YouTube video ID. E.g. `dQw4w9WgXcQ`",
    },
    channel: {
      type: "string",
      label: "Channel",
      description: "YouTube: an `@handle`, a `/channel/UC...` URL or a `UC...` ID. TikTok or Instagram: the profile URL. E.g. `@veritasium`",
    },
    playlist: {
      type: "string",
      label: "Playlist",
      description: "YouTube: a playlist URL or `PL...` ID. TikTok: a playlist URL.",
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "The maximum number of results to return in one page, from 1 to 50. Defaults to 5.",
      min: 1,
      max: 50,
      optional: true,
    },
    cursor: {
      type: "string",
      label: "Cursor",
      description: "The `next_cursor` from a previous response, to read the next page. Leave empty for the first page.",
      optional: true,
    },
    jobId: {
      type: "string",
      label: "Job ID",
      description: "The `job_id` of an AI transcription job, as returned by Get Transcript when the audio took longer than the action waits.",
    },
  },
  methods: {
    _headers() {
      return {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "Accept": "application/json",
      };
    },
    _makeRequest({
      $ = this, path, headers = {}, ...opts
    } = {}) {
      return axios($, {
        baseURL: API_BASE_URL,
        url: path,
        ...opts,
        headers: {
          ...headers,
          ...this._headers(),
        },
      });
    },
    _sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    },
    _clean(body) {
      return Object.fromEntries(
        Object.entries(body).filter(([
          , value,
        ]) => value !== undefined && value !== null && value !== ""),
      );
    },
    getCreditBalance({ $ } = {}) {
      return this._makeRequest({
        $,
        path: "/me",
      });
    },
    getJob({
      $, jobId,
    } = {}) {
      const id = `${jobId ?? ""}`.trim();
      if (!JOB_ID_PATTERN.test(id)) {
        throw new Error("The job ID is not valid. Use the `job_id` returned by Get Transcript.");
      }
      return this._makeRequest({
        $,
        path: `/transcripts/jobs/${id}`,
      });
    },
    /**
     * Fetch a transcript. Audio that has to be transcribed can take longer than
     * one request, so the API answers with a job (`status: "processing"`). The
     * job is polled until it finishes or the wait runs out; a job still
     * running then is returned as it stands, for Get Job Status to read.
     */
    async getTranscript({
      $, video, mode, language, timestamps,
    } = {}) {
      let response = await this._makeRequest({
        $,
        method: "POST",
        path: "/transcripts/video",
        timeout: REQUEST_TIMEOUT_MS,
        data: this._clean({
          video,
          mode,
          language,
          timestamps,
        }),
      });
      if (response?.status !== "processing" || !response?.job_id) {
        return response;
      }
      const deadline = Date.now() + JOB_WAIT_MS;
      for (;;) {
        let remaining = deadline - Date.now();
        if (remaining <= 0) {
          break;
        }
        await this._sleep(Math.min(JOB_POLL_MS, remaining));
        remaining = deadline - Date.now();
        if (remaining <= 0) {
          break;
        }
        response = await this.getJob({
          $,
          jobId: response.job_id,
        });
        if (response?.status !== "processing") {
          return response;
        }
      }
      return response;
    },
    searchVideos({
      $, ...body
    } = {}) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/transcripts/search",
        data: this._clean(body),
      });
    },
    listChannelVideos({
      $, ...body
    } = {}) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/transcripts/channel",
        data: this._clean(body),
      });
    },
    listPlaylistVideos({
      $, ...body
    } = {}) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/transcripts/playlist",
        data: this._clean(body),
      });
    },
  },
};
