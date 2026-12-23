import pricesentry from "../../pricesentry.app.mjs";

export default {
  key: "pricesentry-list-tracked-items",
  name: "List Tracked Items",
  description: "List the competitor product URLs tracked in the connected PriceSentry workspace, with last good price, stock state, MAP floor and health status. Use the returned item IDs with **List Price Observations**. [See the documentation](https://pricesentry.listingrail.com/openapi.json)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    pricesentry,
  },
  async run({ $ }) {
    const { items = [] } = await this.pricesentry.listTrackedItems({
      $,
    });
    const label = items.length === 1
      ? "tracked item"
      : "tracked items";
    $.export("$summary", `Found ${items.length} ${label}`);
    return items;
  },
};
