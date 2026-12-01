import crossly from "../../crossly.app.mjs";
import { CARRIERS } from "../../common/constants.mjs";
import { toNumber } from "../../common/utils.mjs";

export default {
  key: "crossly-add-tracking",
  name: "Add Tracking",
  description: "Submit a carrier and tracking number for an order. Crossly pushes it to the marketplace the order came from and marks the order shipped."
    + " Use **List Orders** to find orders that still need fulfillment. To change only the status or notes use **Update Order**."
    + " [See the documentation](https://crossly.net/docs/api-orders#submit-tracking)",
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
    carrier: {
      type: "string",
      label: "Carrier",
      description: `The shipping carrier. One of ${CARRIERS.map((c) => `\`${c}\``).join(", ")}, e.g. \`usps\`.`,
      options: CARRIERS,
    },
    trackingNumber: {
      type: "string",
      label: "Tracking Number",
      description: "The carrier tracking number, e.g. `9400111899223197428490`. Spaces are removed.",
    },
    labelCost: {
      type: "string",
      label: "Label Cost",
      description: "What the shipping label cost, in dollars, counted in net profit, e.g. `5.40`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const trackingNumber = this.trackingNumber.replace(/\s+/g, "");
    const res = await this.crossly.addTracking({
      $,
      orderId: this.orderId,
      data: {
        trackingNumber,
        carrier: this.carrier,
        labelCost: toNumber(this.labelCost, "Label Cost"),
      },
    });
    $.export("$summary", `Submitted ${this.carrier} tracking ${trackingNumber} for order ${this.orderId}`);
    return res;
  },
};
