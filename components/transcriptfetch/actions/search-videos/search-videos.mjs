import app from "../../transcriptfetch.app.mjs";
import {
  DURATION_OPTIONS,
  SEARCH_PLATFORM_OPTIONS,
  SEARCH_TYPE_OPTIONS,
  SORT_OPTIONS,
  UPLOAD_DATE_OPTIONS,
} from "../../common/constants.mjs";

export default {
  key: "transcriptfetch-search-videos",
  name: "Search Videos",
  description: "Searches YouTube, TikTok or Instagram by keyword and returns matching videos, or on YouTube channels or playlists. Each video result can be passed to Get Transcript. [See the documentation](https://transcriptfetch.com/docs/youtube/search)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    query: {
      type: "string",
      label: "Query",
      description: "The keyword search. E.g. `how to tie a tie`",
    },
    platform: {
      type: "string",
      label: "Platform",
      description: "Where to search. Defaults to YouTube. The options below apply to YouTube only.",
      options: SEARCH_PLATFORM_OPTIONS,
      optional: true,
    },
    type: {
      type: "string",
      label: "Result Type",
      description: "YouTube only. What to search for. Defaults to video.",
      options: SEARCH_TYPE_OPTIONS,
      optional: true,
    },
    uploadDate: {
      type: "string",
      label: "Uploaded Within",
      description: "YouTube video search only. Keep videos uploaded within this period.",
      options: UPLOAD_DATE_OPTIONS,
      optional: true,
    },
    duration: {
      type: "string",
      label: "Duration",
      description: "YouTube video search only. Keep videos of this length.",
      options: DURATION_OPTIONS,
      optional: true,
    },
    sort: {
      type: "string",
      label: "Sort",
      description: "YouTube only. The result order. Defaults to relevance.",
      options: SORT_OPTIONS,
      optional: true,
    },
    captions: {
      type: "boolean",
      label: "Captions Only",
      description: "YouTube video search only. Keep only videos that have captions.",
      optional: true,
    },
    limit: {
      propDefinition: [
        app,
        "limit",
      ],
    },
    cursor: {
      propDefinition: [
        app,
        "cursor",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.searchVideos({
      $,
      query: this.query,
      platform: this.platform,
      type: this.type,
      upload_date: this.uploadDate,
      duration: this.duration,
      sort: this.sort,
      captions: this.captions,
      limit: this.limit,
      cursor: this.cursor,
    });
    const count = response?.data?.videos?.length;
    $.export("$summary", `Successfully searched for "${this.query}"${typeof count === "number"
      ? ` (${count} videos)`
      : ""}`);
    return response;
  },
};
