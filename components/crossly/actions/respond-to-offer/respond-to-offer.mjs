import { ConfigurationError } from "@pipedream/platform";
import crossly from "../../crossly.app.mjs";
import { toNumber } from "../../common/utils.mjs";

export default {
  key: "crossly-respond-to-offer",
  name: "Respond to Offer",
  description: "Accept, decline or counter a buyer offer on a Crossly marketplace listing."
    + " Use **List Offers** with status `pending` to find open offers."
    + " Accepting turns the offer into an order; a counter needs a Counter Price."
    + " [See the documentation](https://crossly.net/docs/ref-offers)",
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
    offerId: {
      propDefinition: [
        crossly,
        "offerId",
      ],
    },
    action: {
      type: "string",
      label: "Action",
      description: "What to do with the offer. One of `accept`, `decline`, `counter`, e.g. `accept`.",
      options: [
        "accept",
        "decline",
        "counter",
      ],
    },
    counterPrice: {
      type: "string",
      label: "Counter Price",
      description: "Your counter amount in dollars, required when Action is `counter`, e.g. `75.00`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const data = {
      action: this.action,
    };
    if (this.action === "counter") {
      const dollars = toNumber(this.counterPrice, "Counter Price");
      if (!dollars || dollars <= 0) throw new ConfigurationError("Counter Price is required to counter, e.g. `75.00`.");
      data.counterCents = Math.round(dollars * 100);
    }
    const res = await this.crossly.respondToOffer({
      $,
      offerId: this.offerId,
      data,
    });
    $.export("$summary", `Offer ${this.offerId}: ${res.status}`);
    return res;
  },
};
