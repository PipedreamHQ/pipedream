import app from "../../google_vertex_ai.app.mjs";

export default {
  key: "google_vertex_ai-list-models",
  name: "List Models",
  description: "List the Google-published foundation models available on Vertex AI, such as Veo and Gemini models. Use this to find a current model ID (e.g. `veo-3.0-generate-001`) for the `Model` prop of **Generate Video from Text** or **Generate Video from Image**, since model IDs are added and retired over time. Use `Name Filter` to narrow results, e.g. `veo`. A listed model may still require access to be granted on your project. [See the documentation](https://cloud.google.com/vertex-ai/docs/reference/rest/v1beta1/publishers.models/list)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    app,
    nameFilter: {
      type: "string",
      label: "Name Filter",
      description: "Only return models whose ID contains this text (case-insensitive), e.g. `veo` or `gemini`. Leave empty to return all models.",
      optional: true,
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "Maximum number of models to return after filtering, e.g. `50`.",
      default: 100,
      min: 1,
      optional: true,
    },
  },
  async run({ $ }) {
    const filter = this.nameFilter?.toLowerCase();
    const models = [];
    let pageToken;

    do {
      const response = await this.app.listPublisherModels({
        $,
        params: {
          pageSize: 100,
          pageToken,
        },
      });
      for (const model of response.publisherModels || []) {
        const id = model.name?.split("/").pop();
        if (!filter || id?.toLowerCase().includes(filter)) {
          models.push({
            id,
            ...model,
          });
        }
      }
      pageToken = response.nextPageToken;
    } while (pageToken && models.length < this.maxResults);

    const result = models.slice(0, this.maxResults);
    $.export("$summary", `Found ${result.length} model${result.length === 1
      ? ""
      : "s"}`);
    return result;
  },
};
