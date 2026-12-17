import app from "../../proxy_monster.app.mjs";

export default {
  key: "proxy_monster-get-quote",
  name: "Get Quote",
  description: "Compute the exact price of a proxy configuration (volume tiers, reseller discount, promo code) and whether the account balance covers it. Never buys anything. Set only the fields of the chosen product: `residential` needs `gb`; `unlimited` needs `mbps` and `days`; `isp` and `datacenter` need `quantity` and `country`; `rotating_datacenter` needs `days`; `ipv6` needs `threads`. Returns `total` (integer cents in USD), `unit_price` and the discounts. [See the documentation](https://github.com/proxy-monster/docs/blob/main/docs/api-reference/orders.md)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    app,
    product: {
      propDefinition: [
        app,
        "product",
      ],
    },
    gb: {
      propDefinition: [
        app,
        "gb",
      ],
    },
    mbps: {
      propDefinition: [
        app,
        "mbps",
      ],
    },
    days: {
      propDefinition: [
        app,
        "days",
      ],
    },
    quantity: {
      propDefinition: [
        app,
        "quantity",
      ],
    },
    country: {
      propDefinition: [
        app,
        "country",
      ],
    },
    threads: {
      propDefinition: [
        app,
        "threads",
      ],
    },
    months: {
      propDefinition: [
        app,
        "months",
      ],
    },
    promoCode: {
      propDefinition: [
        app,
        "promoCode",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.createQuote({
      $,
      data: {
        ...this.app.buildOrderSpec(this),
        promo_code: this.promoCode,
      },
    });
    $.export("$summary", `Quote: ${response.description ?? this.product}, total ${(response.total.amount_cents / 100).toFixed(2)} ${response.total.currency}`);
    return response;
  },
};
