import zebracat from "../../zebracat.app.mjs";

export default {
  key: "zebracat-list-video-types",
  name: "List Video Types",
  description: "List the kinds of video Zebracat can make, e.g. `ai_video`. Each type has a `media_type` to pass as **Video Type** to **Create Video** or **Estimate Video Price**, a `label`, `paid_only`, and `available`, which says whether your plan can use it. [See the documentation](https://api.zebracat.ai/docs/guides/video-lifecycle)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    zebracat,
  },
  async run({ $ }) {
    const response = await this.zebracat.listVideoTypes({
      $,
    });
    const count = response.types?.length ?? 0;
    $.export("$summary", `Found ${count} video type${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
