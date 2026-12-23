import tarifaoficio from "../../tarifaoficio.app.mjs";

export default {
  key: "tarifaoficio-list-states",
  name: "List States",
  description: "List all 50 US states supported by TarifaOficio USA with two-letter codes, 2026 minimum wages, labor multipliers, sales tax rates and metro areas. Use the returned `abbr` or `slug` as the `state` input for **Calculate Trade Price** or **Generate Bilingual Quote Draft**, and use **List Trades** to find trade slugs. [See the documentation](https://tarifa.listingrail.com/openapi.json)",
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
    const { states = [] } = await this.tarifaoficio.listStates({
      $,
    });
    $.export("$summary", `Found ${states.length} US states`);
    return states;
  },
};
