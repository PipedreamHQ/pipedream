import { ConfigurationError } from "@pipedream/platform";
import crossly from "../../crossly.app.mjs";
import { inventoryBody } from "../../common/utils.mjs";

export default {
  key: "crossly-update-inventory-item",
  name: "Update Inventory Item",
  description: "Change some fields of an inventory item; fields left empty are kept."
    + " This does not push to live listings: use **Update Listing** for that, or **Set Stock** for quantities."
    + " Use **List Inventory** to find the item."
    + " [See the documentation](https://crossly.net/docs/api-inventory#update)",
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
    inventoryItemId: {
      propDefinition: [
        crossly,
        "inventoryItemId",
      ],
    },
    defaultTitle: {
      propDefinition: [
        crossly,
        "title",
      ],
    },
    sku: {
      propDefinition: [
        crossly,
        "sku",
      ],
    },
    quantity: {
      propDefinition: [
        crossly,
        "quantity",
      ],
    },
    brand: {
      propDefinition: [
        crossly,
        "brand",
      ],
    },
    size: {
      propDefinition: [
        crossly,
        "size",
      ],
    },
    condition: {
      propDefinition: [
        crossly,
        "condition",
      ],
    },
    originalPrice: {
      propDefinition: [
        crossly,
        "originalPrice",
      ],
    },
    images: {
      propDefinition: [
        crossly,
        "images",
      ],
    },
    tags: {
      propDefinition: [
        crossly,
        "tags",
      ],
    },
    notes: {
      propDefinition: [
        crossly,
        "notes",
      ],
    },
    additionalFields: {
      propDefinition: [
        crossly,
        "additionalInventoryFields",
      ],
    },
  },
  async run({ $ }) {
    const data = inventoryBody(this);
    if (!Object.keys(data).length) throw new ConfigurationError("Provide at least one field to change.");
    const item = await this.crossly.updateInventoryItem({
      $,
      inventoryItemId: this.inventoryItemId,
      data,
    });
    $.export("$summary", `Updated inventory item ${this.inventoryItemId}`);
    return item;
  },
};
