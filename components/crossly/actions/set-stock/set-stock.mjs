import crossly from "../../crossly.app.mjs";

export default {
  key: "crossly-set-stock",
  name: "Set Stock",
  description: "Set, increase or decrease the available stock of one or more inventory items in one write."
    + " Live marketplace listings follow, and anything that reaches 0 is delisted. Units reserved by open orders are kept."
    + " Use **List Inventory** to find the items."
    + " [See the documentation](https://crossly.net/docs/api-inventory#more-inventory-endpoints)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    crossly,
    inventoryItemIds: {
      propDefinition: [
        crossly,
        "inventoryItemId",
      ],
      type: "string[]",
      label: "Inventory Item IDs",
      description: "The items to change, e.g. `[\"3f4a7d9c-2b8e-4a1f-9c6d-1e2f3a4b5c6d\"]`. Use **List Inventory** to find them (the `id` field).",
    },
    mode: {
      type: "string",
      label: "Mode",
      description: "How Value is applied. One of `set`, `increase`, `decrease`, e.g. `set`.",
      options: [
        "set",
        "increase",
        "decrease",
      ],
      default: "set",
    },
    value: {
      type: "integer",
      label: "Value",
      description: "The available stock to set, or the amount to add or subtract, e.g. `3`.",
      min: 0,
    },
    syncMarketplaces: {
      type: "boolean",
      label: "Sync Marketplaces",
      description: "Push the new stock to live listings, e.g. `true`. Defaults to `true`.",
      optional: true,
      default: true,
    },
  },
  async run({ $ }) {
    const res = await this.crossly.setStock({
      $,
      data: {
        ids: this.inventoryItemIds,
        mode: this.mode,
        value: this.value,
        syncMarketplaces: this.syncMarketplaces ?? true,
      },
    });
    $.export("$summary", `Stock ${this.mode} ${this.value}: ${res.affected} affected, ${res.skipped} skipped`);
    return res;
  },
};
