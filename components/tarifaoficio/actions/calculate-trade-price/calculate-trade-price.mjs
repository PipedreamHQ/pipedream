import tarifaoficio from "../../tarifaoficio.app.mjs";
import { summarizePriceEstimate } from "../../common/utils.mjs";

export default {
  key: "tarifaoficio-calculate-trade-price",
  name: "Calculate Trade Price",
  description: "Calculate low, mid and high flat-rate USD price estimates, effective hourly rate, labor, materials and overhead breakdown, net profit and metro benchmarks for one US home-service trade in one state. Use **List Trades** and **List States** to find valid inputs, and **Generate Bilingual Quote Draft** to turn the estimate into a client-ready quote. [See the documentation](https://tarifa.listingrail.com/openapi.json)",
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
    state: {
      propDefinition: [
        tarifaoficio,
        "state",
      ],
    },
    trade: {
      propDefinition: [
        tarifaoficio,
        "trade",
      ],
    },
    quantity: {
      propDefinition: [
        tarifaoficio,
        "quantity",
      ],
    },
    serviceLevel: {
      propDefinition: [
        tarifaoficio,
        "serviceLevel",
        (configuredProps) => ({
          trade: configuredProps.trade,
        }),
      ],
    },
    frequency: {
      propDefinition: [
        tarifaoficio,
        "frequency",
        (configuredProps) => ({
          trade: configuredProps.trade,
        }),
      ],
    },
    metro: {
      propDefinition: [
        tarifaoficio,
        "metro",
        (configuredProps) => ({
          state: configuredProps.state,
        }),
      ],
    },
    addons: {
      propDefinition: [
        tarifaoficio,
        "addons",
        (configuredProps) => ({
          trade: configuredProps.trade,
        }),
      ],
    },
    profitMarginPct: {
      propDefinition: [
        tarifaoficio,
        "profitMarginPct",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.tarifaoficio.calculatePrice({
      $,
      state: this.state,
      trade: this.trade,
      quantity: this.quantity,
      serviceLevel: this.serviceLevel,
      frequency: this.frequency,
      metro: this.metro,
      addons: this.addons,
      profitMarginPct: this.profitMarginPct,
    });
    $.export("$summary", summarizePriceEstimate(response));
    return response;
  },
};
