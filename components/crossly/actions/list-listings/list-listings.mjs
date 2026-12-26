import crossly from "../../crossly.app.mjs";
import { compact } from "../../common/utils.mjs";

export default {
  key: "crossly-list-listings",
  name: "List Listings",
  description: "List listings, optionally filtered by marketplace, status, SKU, tag or change time. Returns each listing's `id`, title, price and status."
    + " Use **Get Listing** for one listing's marketplace rows, **Update Listing** to change it and **Delist Listing** to end it."
    + " [See the documentation](https://crossly.net/docs/api-listings#list)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    crossly,
    platform: {
      propDefinition: [
        crossly,
        "platform",
      ],
    },
    status: {
      type: "string",
      label: "Status",
      description: "Only listings with this status, e.g. `active`. Common values: `draft`, `active`, `ended`, `sold`.",
      optional: true,
    },
    sku: {
      propDefinition: [
        crossly,
        "sku",
      ],
      description: "Only listings with exactly this SKU, e.g. `LEV-501-3232`.",
    },
    tag: {
      type: "string",
      label: "Tag",
      description: "Only listings carrying any of these tags, comma-separated, e.g. `denim,vintage`.",
      optional: true,
    },
    stillLive: {
      type: "boolean",
      label: "Still Live",
      description: "Set to `true` for only listings still active on at least one marketplace, e.g. `true`.",
      optional: true,
    },
    updatedSince: {
      propDefinition: [
        crossly,
        "updatedSince",
      ],
    },
    maxResults: {
      propDefinition: [
        crossly,
        "maxResults",
      ],
    },
  },
  async run({ $ }) {
    const rows = [];
    for await (const row of this.crossly.paginate({
      fn: (opts) => this.crossly.listListings({
        $,
        ...opts,
      }),
      params: compact({
        platform: this.platform,
        status: this.status,
        sku: this.sku,
        tag: this.tag,
        stillLive: this.stillLive,
        updatedSince: this.updatedSince,
      }),
      max: this.maxResults,
    })) rows.push(row);
    $.export("$summary", `Retrieved ${rows.length} listing(s)`);
    return rows;
  },
};
