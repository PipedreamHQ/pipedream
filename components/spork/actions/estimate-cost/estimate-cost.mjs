import { ESTIMATE_TOOLS } from "../../common/constants.mjs";
import spork from "../../spork.app.mjs";

export default {
  key: "spork-estimate-cost",
  name: "Estimate Cost",
  description: "Estimate credits needed before running a batch of Spork API calls (0 credits). [See the documentation](https://spork.run/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    spork,
    tool: {
      type: "string",
      label: "Tool",
      description: "Spork tool slug to estimate credits for",
      options: ESTIMATE_TOOLS,
    },
    quantity: {
      type: "integer",
      label: "Quantity",
      description: "Number of calls to estimate",
      default: 1,
    },
  },
  async run({ $ }) {
    const response = await this.spork.estimateCost({
      $,
      data: {
        tool: this.tool,
        quantity: this.quantity,
      },
    });

    $.export("$summary", `Estimated cost for ${this.quantity} ${this.tool} call(s)`);
    return response;
  },
};
