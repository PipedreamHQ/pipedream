import tarifaoficio from "../../tarifaoficio.app.mjs";
import { summarizeStateComparison } from "../../common/utils.mjs";

export default {
  key: "tarifaoficio-compare-state-rates",
  name: "Compare State Rates",
  description: "Compare standard flat-rate and effective hourly pricing for one US home-service trade across up to 10 states. Use **List Trades** and **List States** to find valid inputs, and **Calculate Trade Price** for the full cost and metro breakdown in one state. [See the documentation](https://tarifa.listingrail.com/openapi.json)",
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
    trade: {
      propDefinition: [
        tarifaoficio,
        "trade",
      ],
    },
    states: {
      propDefinition: [
        tarifaoficio,
        "states",
      ],
    },
    quantity: {
      propDefinition: [
        tarifaoficio,
        "quantity",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.tarifaoficio.compareStateRates({
      $,
      trade: this.trade,
      states: this.states,
      quantity: this.quantity,
    });
    $.export("$summary", summarizeStateComparison(response));
    return response;
  },
};
