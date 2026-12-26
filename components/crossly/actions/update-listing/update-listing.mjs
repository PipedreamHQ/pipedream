import { ConfigurationError } from "@pipedream/platform";
import crossly from "../../crossly.app.mjs";
import {
  compact, parseObject, toNumber,
} from "../../common/utils.mjs";

export default {
  key: "crossly-update-listing",
  name: "Update Listing",
  description: "Edit a listing and push the change to its live marketplace copies; Crossly queues one update job per marketplace."
    + " Use **List Listings** to find the listing. To change stock use **Set Stock**."
    + " [See the documentation](https://crossly.net/docs/api-listings#update)",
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
    listingId: {
      propDefinition: [
        crossly,
        "listingId",
      ],
    },
    price: {
      propDefinition: [
        crossly,
        "price",
      ],
      description: "The new price in dollars, e.g. `79.00`.",
    },
    title: {
      propDefinition: [
        crossly,
        "title",
      ],
    },
    description: {
      propDefinition: [
        crossly,
        "listingDescription",
      ],
    },
    additionalChanges: {
      type: "object",
      label: "Additional Changes",
      description: "Any other listing fields to change as a JSON object, e.g. `{\"brand\": \"Levi's\", \"size\": \"32x32\"}`.",
      optional: true,
    },
    platforms: {
      propDefinition: [
        crossly,
        "platforms",
      ],
      description: "Only push to these marketplaces, e.g. `[\"ebay\"]`. Leave empty for everywhere the listing is live.",
      optional: true,
    },
  },
  async run({ $ }) {
    const changes = {
      ...compact({
        price: toNumber(this.price, "Price"),
        title: this.title,
        description: this.description,
      }),
      ...parseObject(this.additionalChanges),
    };
    if (!Object.keys(changes).length) throw new ConfigurationError("Provide at least one field to change.");
    const res = await this.crossly.updateListing({
      $,
      listingId: this.listingId,
      data: compact({
        changes,
        platforms: this.platforms,
      }),
    });
    $.export("$summary", `Updated listing ${this.listingId} (${res.jobs?.length ?? 0} update job(s))`);
    return res;
  },
};
