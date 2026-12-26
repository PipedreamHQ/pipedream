import crossly from "../../crossly.app.mjs";

export default {
  key: "crossly-delist-listing",
  name: "Delist Listing",
  description: "End a listing on every marketplace it is live on, or only on some of them; Crossly queues one delist job per marketplace."
    + " Use **List Listings** to find the listing, and **Get Listing** to see where it is still live."
    + " [See the documentation](https://crossly.net/docs/api-listings#delist)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: true,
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
    platforms: {
      propDefinition: [
        crossly,
        "platforms",
      ],
      description: "Only delist on these marketplaces, e.g. `[\"poshmark\"]`. Leave empty to delist everywhere.",
      optional: true,
    },
  },
  async run({ $ }) {
    const res = await this.crossly.delistListing({
      $,
      listingId: this.listingId,
      params: this.platforms?.length
        ? {
          platforms: this.platforms.join(","),
        }
        : undefined,
    });
    $.export("$summary", `Queued ${res.jobs?.length ?? 0} delist job(s) for listing ${this.listingId}`);
    return res;
  },
};
