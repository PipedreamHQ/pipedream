import crossly from "../../crossly.app.mjs";
import { compact } from "../../common/utils.mjs";

export default {
  key: "crossly-list-inventory",
  name: "List Inventory",
  description: "List inventory items, optionally filtered by status, SKU, marketplaces or change time. Returns each item's `id`, title, SKU and stock."
    + " Use **Get Inventory Item** for one item's full details, and **Set Stock** to change quantities."
    + " [See the documentation](https://crossly.net/docs/api-inventory#list-inventory)",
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
    status: {
      type: "string",
      label: "Status",
      description: "Only items with this status. One of `active`, `sold`, `archived`, e.g. `active`.",
      options: [
        "active",
        "sold",
        "archived",
      ],
      optional: true,
    },
    sku: {
      propDefinition: [
        crossly,
        "sku",
      ],
      description: "Only the item with exactly this SKU, e.g. `LEV-501-3232`.",
    },
    platforms: {
      propDefinition: [
        crossly,
        "platforms",
      ],
      description: "Only items live on any of these marketplaces (or on none of them, with Platform Mode `not_listed`), e.g. `[\"ebay\"]`.",
      optional: true,
    },
    platformMode: {
      type: "string",
      label: "Platform Mode",
      description: "How Platforms filters. `listed` (default) keeps items live on any of them; `not_listed` keeps items live on none of them, e.g. `not_listed`.",
      options: [
        "listed",
        "not_listed",
      ],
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
      fn: (opts) => this.crossly.listInventory({
        $,
        ...opts,
      }),
      params: compact({
        status: this.status,
        sku: this.sku,
        platforms: this.platforms?.join(","),
        platformMode: this.platformMode,
        updatedSince: this.updatedSince,
      }),
      max: this.maxResults,
    })) rows.push(row);
    $.export("$summary", `Retrieved ${rows.length} inventory item(s)`);
    return rows;
  },
};
