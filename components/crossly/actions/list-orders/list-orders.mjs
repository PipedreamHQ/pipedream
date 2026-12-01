import crossly from "../../crossly.app.mjs";
import { compact } from "../../common/utils.mjs";

export default {
  key: "crossly-list-orders",
  name: "List Orders",
  description: "List orders with sale price, fees, SKU and line items, optionally filtered by status, marketplace, channel or change time."
    + " Use **Get Order** for one order, **Add Tracking** to ship it and **Update Order** to change its status."
    + " [See the documentation](https://crossly.net/docs/api-orders#list-orders)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    crossly,
    status: {
      type: "string",
      label: "Status",
      description: "Only orders with exactly this status, e.g. `needs_fulfillment`. Other values include `shipped`, `delivered`, `refunded`, `disputed`.",
      optional: true,
    },
    platform: {
      propDefinition: [
        crossly,
        "platform",
      ],
    },
    channel: {
      type: "string",
      label: "Channel",
      description: "Only orders sold through this business channel, e.g. `retail`.",
      options: [
        "retail",
        "wholesale",
        "auction",
        "live",
        "world",
        "pos",
        "rental",
      ],
      optional: true,
    },
    updatedSince: {
      propDefinition: [
        crossly,
        "updatedSince",
      ],
    },
    maxResults: {
      propDefinition: [
        crossly,
        "maxResults",
      ],
    },
  },
  async run({ $ }) {
    const rows = [];
    for await (const row of this.crossly.paginate({
      fn: (opts) => this.crossly.listOrders({
        $,
        ...opts,
      }),
      params: compact({
        status: this.status,
        platform: this.platform,
        channel: this.channel,
        updatedSince: this.updatedSince,
      }),
      max: this.maxResults,
    })) rows.push(row);
    $.export("$summary", `Retrieved ${rows.length} order(s)`);
    return rows;
  },
};
