import crossly from "../../crossly.app.mjs";
import { inventoryBody } from "../../common/utils.mjs";

export default {
  key: "crossly-create-inventory-item",
  name: "Create Inventory Item",
  description: "Add an item to your Crossly inventory, ready to crosspost. Counts towards the plan's monthly new items."
    + " To put it up for sale on marketplaces use **Create Listing (Crosspost)** with the returned `id` as the inventory item."
    + " Price and description are listing fields: set them on the listing."
    + " [See the documentation](https://crossly.net/docs/api-inventory#create)",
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
    defaultTitle: {
      propDefinition: [
        crossly,
        "title",
      ],
      optional: false,
    },
    sku: {
      propDefinition: [
        crossly,
        "sku",
      ],
      description: "Your own stock code, unique in your inventory, e.g. `LEV-501-3232`.",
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
    const item = await this.crossly.createInventoryItem({
      $,
      data: inventoryBody(this),
    });
    $.export("$summary", `Created inventory item ${item.id}`);
    return item;
  },
};
