import tarifaoficio from "../../tarifaoficio.app.mjs";
import { summarizeQuoteDraft } from "../../common/utils.mjs";

export default {
  key: "tarifaoficio-generate-bilingual-quote-draft",
  name: "Generate Bilingual Quote Draft",
  description: "Generate a client-ready English, Spanish or bilingual contractor quote draft with state-adjusted pricing, scope summary and Zelle, Venmo or Cash App payment instructions. Use **Calculate Trade Price** for the full cost and metro breakdown, and **List Trades** or **List States** for valid inputs. [See the documentation](https://tarifa.listingrail.com/openapi.json)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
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
    language: {
      type: "string",
      label: "Language",
      description: "Quote language: `bilingual` for English and Spanish, `en` for English or `es` for Spanish, e.g. `bilingual`. Defaults to `bilingual`.",
      optional: true,
      default: "bilingual",
      options: [
        {
          label: "Bilingual (English and Spanish)",
          value: "bilingual",
        },
        {
          label: "English",
          value: "en",
        },
        {
          label: "Spanish",
          value: "es",
        },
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
    clientName: {
      type: "string",
      label: "Client Name",
      description: "Optional client or homeowner name shown on the quote, e.g. `Ana Lopez`.",
      optional: true,
    },
    businessName: {
      type: "string",
      label: "Business Name",
      description: "Optional contractor business name shown on the quote, e.g. `Limpieza Ana`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.tarifaoficio.generateQuoteDraft({
      $,
      state: this.state,
      trade: this.trade,
      language: this.language,
      quantity: this.quantity,
      serviceLevel: this.serviceLevel,
      frequency: this.frequency,
      metro: this.metro,
      addons: this.addons,
      profitMarginPct: this.profitMarginPct,
      clientName: this.clientName,
      businessName: this.businessName,
    });
    $.export("$summary", summarizeQuoteDraft(response));
    return response;
  },
};
