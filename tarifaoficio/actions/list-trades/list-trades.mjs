import tarifaoficio from "../../tarifaoficio.app.mjs";

export default {
  key: "tarifaoficio-list-trades",
  name: "List Trades",
  description: "List the 10 US home-service trades supported by TarifaOficio USA with their slugs, units, default job sizes, service levels, frequencies and add-on IDs. Use the returned `slug` as the `trade` input for **Calculate Trade Price**, **Compare State Rates** or **Generate Bilingual Quote Draft**, and use **List States** to find state codes. [See the documentation](https://tarifa.listingrail.com/openapi.json)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    tarifaoficio,
  },
  async run({ $ }) {
    const { trades = [] } = await this.tarifaoficio.listTrades({
      $,
    });
    $.export("$summary", `Found ${trades.length} supported trades`);
    return trades;
  },
};
