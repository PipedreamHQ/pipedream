import app from "../../proxy_monster.app.mjs";

export default {
  key: "proxy_monster-create-order",
  name: "Create Order",
  description: "Buy proxies, paid from the proxy.monster account balance (API token scope `orders`). Use **Get Quote** first to check the price. Set only the fields of the chosen product: `residential` needs `gb`; `unlimited` needs `mbps` and `days`; `isp` and `datacenter` need `quantity` and `country`; `rotating_datacenter` needs `days`; `ipv6` needs `threads`. The request is idempotent: retrying with the same `idempotencyKey` never buys twice. Returns the order with its status and delivered services. [See the documentation](https://github.com/proxy-monster/docs/blob/main/docs/api-reference/orders.md)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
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
    label: {
      type: "string",
      label: "Label",
      description: "Your name for the service",
      optional: true,
    },
    externalRef: {
      type: "string",
      label: "External Reference",
      description: "Your own reference (e.g. your customer's order ID), returned on the order and in webhooks",
      optional: true,
    },
    autoRenew: {
      type: "boolean",
      label: "Auto Renew",
      description: "Renew automatically from the balance before expiry",
      optional: true,
    },
    whitelistIps: {
      type: "string[]",
      label: "Allowed IPs",
      description: "IPs or CIDR ranges allowed to use the proxies without a password (up to 20)",
      optional: true,
    },
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "8 to 255 printable characters. Defaults to a random UUID.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.app.createOrder({
      $,
      idempotencyKey: this.idempotencyKey,
      data: {
        ...this.app.buildOrderSpec(this),
        promo_code: this.promoCode,
        label: this.label,
        external_ref: this.externalRef,
        auto_renew: this.autoRenew,
        whitelist_ips: this.whitelistIps,
      },
    });
    $.export("$summary", `Order ${response.id} placed (${response.status})`);
    return response;
  },
};
