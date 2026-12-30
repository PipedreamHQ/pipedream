import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-search-trademarks",
  name: "Search Trademarks",
  description: "Get a verdict, matches and a risk explanation for a name across nine trademark registers: the US and EU live registers, plus ONOMARK databases for Canada (1,472,782 records), Singapore (886,531), Brazil (868,800 processes), Chile (335,274), Colombia (49,316), Peru (41,600) and Ecuador (164,947, full gazette history since 2016) — each register answered with its own coverage label, never a raw database dump. One charge per call, however many registers you pick: 100 credits (75 from 500 monthly calls, 50 from 2,000). A register outside the list is rejected before charging, and a source failure is refunded in full. [See the documentation](https://onomark.com/developers/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    onomark,
    name: {
      propDefinition: [
        onomark,
        "name",
      ],
    },
    countries: {
      propDefinition: [
        onomark,
        "countries",
      ],
    },
    limit: {
      propDefinition: [
        onomark,
        "limit",
      ],
      description: "Maximum matches to return per register (1-10). Example: `10`",
      min: 1,
      max: 10,
    },
  },
  async run({ $ }) {
    const response = await this.onomark.searchTrademarks({
      $,
      data: {
        name: this.name,
        countries: this.countries,
        limit: this.limit,
      },
    });
    $.export("$summary", `Successfully searched ${this.countries.length} register(s) for "${this.name}" — ${response.credits_charged} credits charged, balance ${response.balance_after}`);
    return response;
  },
};
