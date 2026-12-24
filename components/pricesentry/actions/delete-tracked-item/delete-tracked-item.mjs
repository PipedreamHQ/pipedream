import pricesentry from "../../pricesentry.app.mjs";

export default {
  key: "pricesentry-delete-tracked-item",
  name: "Delete Tracked Item",
  description: "Remove a tracked product from the connected PriceSentry workspace so it is no longer checked and stops using a tracked item slot. Use **List Tracked Items** to find the item ID. [See the documentation](https://pricesentry.listingrail.com/openapi.json)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    pricesentry,
    itemId: {
      propDefinition: [
        pricesentry,
        "itemId",
      ],
      label: "Tracked Item",
      description: "The tracked item ID to delete, e.g. `4`. Required. Use **List Tracked Items** to discover item IDs.",
      optional: false,
    },
  },
  async run({ $ }) {
    const response = await this.pricesentry.deleteTrackedItem({
      $,
      itemId: this.itemId,
    });
    $.export("$summary", `Deleted tracked item #${response.deleted_id}`);
    return response;
  },
};
