import pricesentry from "../../pricesentry.app.mjs";

export default {
  key: "pricesentry-list-price-observations",
  name: "List Price Observations",
  description: "List recent competitor price and stock observations from the connected PriceSentry workspace, optionally filtered to one tracked item. [See the documentation](https://pricesentry.listingrail.com/openapi.json)",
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
    itemId: {
      propDefinition: [
        pricesentry,
        "itemId",
      ],
    },
    limit: {
      propDefinition: [
        pricesentry,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const { observations = [] } = await this.pricesentry.listObservations({
      $,
      itemId: this.itemId,
      limit: this.limit,
    });
    const label = observations.length === 1
      ? "observation"
      : "observations";
    $.export("$summary", `Found ${observations.length} ${label}`);
    return observations;
  },
};
