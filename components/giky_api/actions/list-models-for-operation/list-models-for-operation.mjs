import gikyApi, { OPERATIONS } from "../../giky_api.app.mjs";

export default {
  key: "giky_api-list-models-for-operation",
  name: "List Models for a Media Operation",
  description: "List available models and price rows for one operation from the public [Giky API catalog](https://gikyapi.com/api/catalog).",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: false,
    readOnlyHint: true,
  },
  props: {
    gikyApi,
    operation: {
      propDefinition: [
        gikyApi,
        "operation",
      ],
    },
    limit: {
      type: "integer",
      label: "Maximum Models",
      description: "Maximum matching models to return, from 1 to 50.",
      optional: true,
      default: 20,
    },
  },
  async run({ $ }) {
    const limit = this.limit ?? 20;
    if (!OPERATIONS.includes(this.operation)) {
      throw new Error("Choose one of the supported image or video operations.");
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      throw new Error("Maximum Models must be an integer from 1 to 50.");
    }

    const catalog = await this.gikyApi.listCatalog($);
    if (!Array.isArray(catalog?.models) || typeof catalog.currency !== "string") {
      throw new Error("The Giky API public catalog has an unexpected shape.");
    }

    const results = [];
    for (const model of catalog.models) {
      if (model?.generationAvailable !== true || !Array.isArray(model.prices)) continue;
      const priceRows = model.prices.filter((row) => row?.operation === this.operation);
      if (priceRows.length === 0) continue;
      results.push({
        slug: model.slug,
        name: model.name,
        currency: catalog.currency,
        priceRows,
      });
      if (results.length === limit) break;
    }

    $.export("$summary", `Found ${results.length} available models for ${this.operation}.`);
    return results;
  },
};
