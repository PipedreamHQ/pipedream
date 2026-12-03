import app from "../../google_vertex_ai.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "google_vertex_ai-list-video-models",
  name: "List Video Models",
  description: "List the Google Vertex AI Veo video models, newest first. Use to choose or check a model ID before generating a video, or to see whether a saved model ID still exists. To generate a video use **Generate Video from Text** or **Generate Video from Image** instead. Returns, for each model, `id`, `name`, `versionId`, `launchStage`, `tier` (`standard` or `fast`) and `latest` (true on the newest standard GA model, which the generate actions use when no model is set). Example: maxResults=5 → the 5 newest Veo models, with `latest` on the first standard one. [See the documentation](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/veo-video-generation)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "Maximum number of models to return, newest first, e.g. `10`.",
      default: 20,
      min: 1,
    },
  },
  async run({ $ }) {
    const entries = await this.app.listVideoModels({
      $,
    });
    const ids = entries.map(({ name }) => name.split("/").pop());
    const latestId = utils.pickLatestVideoModel(ids);
    const models = entries.slice(0, this.maxResults).map((entry, i) => ({
      id: ids[i],
      name: entry.name,
      versionId: entry.versionId ?? null,
      launchStage: entry.launchStage ?? null,
      tier: utils.parseVeoModel(ids[i]).fast
        ? "fast"
        : "standard",
      latest: ids[i] === latestId,
    }));
    $.export("$summary", `Found ${entries.length} Veo models; newest: ${latestId ?? ids[0] ?? "none"}`);
    return models;
  },
};
