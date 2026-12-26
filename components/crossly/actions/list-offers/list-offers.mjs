import crossly from "../../crossly.app.mjs";
import { compact } from "../../common/utils.mjs";

export default {
  key: "crossly-list-offers",
  name: "List Offers",
  description: "List buyer offers on your Crossly marketplace listings, including bundle offers. Amounts are in cents (`amountCents`)."
    + " Use **Respond to Offer** to accept, decline or counter one."
    + " Offers made on other marketplaces arrive through the **New Offer Received (Instant)** source."
    + " [See the documentation](https://crossly.net/docs/ref-offers)",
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
      description: "Only offers with this status, e.g. `pending`.",
      options: [
        "pending",
        "accepted",
        "declined",
        "countered",
        "expired",
        "withdrawn",
      ],
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of offers to return, e.g. `50`.",
      optional: true,
      min: 1,
    },
  },
  async run({ $ }) {
    const { offers = [] } = await this.crossly.listOffers({
      $,
      params: compact({
        status: this.status,
        limit: this.limit,
      }),
    });
    $.export("$summary", `Retrieved ${offers.length} offer(s)`);
    return offers;
  },
};
