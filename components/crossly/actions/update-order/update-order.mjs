import { ConfigurationError } from "@pipedream/platform";
import crossly from "../../crossly.app.mjs";
import { compact } from "../../common/utils.mjs";

export default {
  key: "crossly-update-order",
  name: "Update Order",
  description: "Change an order's status or private notes in Crossly."
    + " This does not notify the marketplace: to ship an order and send tracking to the marketplace use **Add Tracking**."
    + " Use **List Orders** to find the order."
    + " [See the documentation](https://crossly.net/docs/api-orders#more-order-endpoints)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    crossly,
    orderId: {
      propDefinition: [
        crossly,
        "orderId",
      ],
    },
    status: {
      type: "string",
      label: "Status",
      description: "The new status, e.g. `delivered`.",
      options: [
        "needs_fulfillment",
        "label_purchased",
        "shipped",
        "in_transit",
        "delivered",
        "completed",
      ],
      optional: true,
    },
    notes: {
      propDefinition: [
        crossly,
        "notes",
      ],
      label: "Notes",
      description: "Private notes on the order, e.g. `Buyer asked for a gift receipt`.",
    },
  },
  async run({ $ }) {
    const data = compact({
      status: this.status,
      notes: this.notes,
    });
    if (!Object.keys(data).length) throw new ConfigurationError("Provide a status or notes.");
    const order = await this.crossly.updateOrder({
      $,
      orderId: this.orderId,
      data,
    });
    $.export("$summary", `Updated order ${this.orderId}${order?.status
      ? ` (${order.status})`
      : ""}`);
    return order;
  },
};
