import {
  TRANSCRIPT_ACTIONS,
  TRANSCRIPT_PLATFORMS,
} from "../../common/constants.mjs";
import everyinfra from "../../everyinfra.app.mjs";

export default {
  key: "everyinfra-extract-video-transcript",
  name: "Extract Video Transcript (9 Platforms)",
  description: "Extract platform-native video transcripts across YouTube, TikTok, Douyin, Bilibili, X/Twitter, Reddit, Facebook, LinkedIn, and Youku ($0.56/1K native captions; $2.50/1K min long-video ASR). [See the documentation](https://everyinfra.com/en/docs?ref=d1-pd-comp-b1)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    everyinfra,
    platform: {
      type: "string",
      label: "Video Platform",
      description: "Platform hosting the target video.",
      options: TRANSCRIPT_PLATFORMS,
      default: "youtube",
    },
    url: {
      type: "string",
      label: "Video URL",
      description: "Public video URL to extract captions or transcript from.",
    },
  },
  async run({ $ }) {
    const action = TRANSCRIPT_ACTIONS[this.platform];
    const response = await this.everyinfra.callPlatformData({
      $,
      data: {
        platform: this.platform,
        action,
        params: {
          url: this.url,
        },
      },
    });
    $.export("$summary", `Extracted ${this.platform} transcript`);
    return response;
  },
};
