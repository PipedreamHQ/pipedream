import {
  axios, ConfigurationError,
} from "@pipedream/platform";
import {
  API_BASE_URL,
  JOB_ID_PATTERN,
  JOB_POLL_MS,
  JOB_WAIT_MS,
  REQUEST_TIMEOUT_MS,
} from "./common/constants.mjs";
import {
  clean, sleep,
} from "./common/utils.mjs";

export default {
  type: "app",
  app: "transcriptfetch",
  propDefinitions: {
    video: {
      type: "string",
      label: "Video",
      description: "A YouTube, TikTok or Instagram video URL, a direct media file URL (mp4, mp3, wav and so on), or an 11-character YouTube video ID, e.g. `dQw4w9WgXcQ`. Use **Search Videos**, **List Channel Videos** or **List Playlist Videos** to find videos (the `url` or `videoId` field of each result).",
    },
    channel: {
      type: "string",
      label: "Channel",
      description: "YouTube: an `@handle`, a `/channel/UC...` URL or a `UC...` ID. TikTok or Instagram: the profile URL, e.g. `@veritasium`. Use **Search Videos** with the Result Type set to channel to find a channel (the `url` field of each result).",
    },
    playlist: {
      type: "string",
      label: "Playlist",
      description: "YouTube: a playlist URL or `PL...` ID. TikTok: a playlist URL, e.g. `PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf`. Use **Search Videos** with the Result Type set to playlist to find a playlist (the `url` field of each result).",
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "The maximum number of results to return in one page, from 1 to 50, e.g. `10`. Defaults to 5.",
      min: 1,
      max: 50,
      optional: true,
    },
    cursor: {
      type: "string",
      label: "Cursor",
      description: "The `next_cursor` from a previous response of **List Channel Videos**, **List Playlist Videos** or **Search Videos**, to read the next page, e.g. `eyJvIjoxMH0`. Leave empty for the first page. Send the same other options with each page.",
      optional: true,
    },
    jobId: {
      type: "string",
      label: "Job ID",
      description: "The `job_id` of an AI transcription job, as returned by **Get Transcript** when the audio took longer than the action waits, e.g. `asr_m3k1x9qz4vb2p7`.",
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
    getCreditBalance({ $ } = {}) {
      return this._makeRequest({
        $,
        path: "/me",
      });
    },
    getJob({
      $, jobId, timeout,
    } = {}) {
      const id = `${jobId ?? ""}`.trim();
      if (!JOB_ID_PATTERN.test(id)) {
        throw new ConfigurationError("The job ID is not valid. Use the `job_id` returned by **Get Transcript**.");
      }
      return this._makeRequest({
        $,
        path: `/transcripts/jobs/${id}`,
        timeout,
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
      const first = await this._makeRequest({
        $,
        method: "POST",
        path: "/transcripts/video",
        timeout: REQUEST_TIMEOUT_MS,
        data: clean({
          video,
          mode,
          language,
          timestamps,
        }),
      });
      if (first?.status !== "processing" || !first?.job_id) {
        return first;
      }
      let response = first;
      const deadline = Date.now() + JOB_WAIT_MS;
      for (;;) {
        let remaining = deadline - Date.now();
        if (remaining <= 0) {
          break;
        }
        await sleep(Math.min(JOB_POLL_MS, remaining));
        remaining = deadline - Date.now();
        if (remaining <= 0) {
          break;
        }
        response = await this.getJob({
          $,
          jobId: first.job_id,
          timeout: Math.min(REQUEST_TIMEOUT_MS, remaining),
        });
        if (response?.status !== "processing") {
          // A finished job always carries both text and segments, so honour
          // timestamps: false here as the transcript endpoint does.
          if (timestamps === false && response?.data?.segments) {
            const data = {
              ...response.data,
            };
            delete data.segments;
            return {
              ...response,
              data,
            };
          }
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
        data: clean(body),
      });
    },
    listChannelVideos({
      $, ...body
    } = {}) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/transcripts/channel",
        data: clean(body),
      });
    },
    listPlaylistVideos({
      $, ...body
    } = {}) {
      return this._makeRequest({
        $,
        method: "POST",
        path: "/transcripts/playlist",
        data: clean(body),
      });
    },
  },
};
