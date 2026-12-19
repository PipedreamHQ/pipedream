import listingrail from "../../listingrail.app.mjs";

export default {
  key: "listingrail-search-listings",
  name: "Search Listings",
  description: "Search live sale or rental listings on one portal source and return normalized rows in a 23-column schema with address, price, beds, baths, property type and URL. Each returned listing uses 1 credit and a free key includes 250 credits per month. Use **List Sources** to pick a valid source key. [See the documentation](https://listingrail.com/docs/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    listingrail,
    source: {
      propDefinition: [
        listingrail,
        "source",
      ],
    },
    location: {
      propDefinition: [
        listingrail,
        "location",
      ],
    },
    listingType: {
      propDefinition: [
        listingrail,
        "listingType",
      ],
    },
    minPrice: {
      propDefinition: [
        listingrail,
        "minPrice",
      ],
    },
    maxPrice: {
      propDefinition: [
        listingrail,
        "maxPrice",
      ],
    },
    minBeds: {
      propDefinition: [
        listingrail,
        "minBeds",
      ],
    },
    maxListings: {
      propDefinition: [
        listingrail,
        "maxListings",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.listingrail.searchListings({
      $,
      data: {
        source: this.source,
        location: this.location,
        type: this.listingType,
        minPrice: this.minPrice,
        maxPrice: this.maxPrice,
        minBeds: this.minBeds,
        limit: this.maxListings,
      },
    });
    const listings = response.listings || [];
    const creditsUsed = response.credits_used || 0;
    const creditsRemaining = response.credits_remaining === undefined
      ? ""
      : `, ${response.credits_remaining} credits remaining`;
    $.export("$summary", `Found ${listings.length} listing${listings.length === 1
      ? ""
      : "s"} on ${this.source} in ${this.location} (${creditsUsed} credit${creditsUsed === 1
      ? ""
      : "s"} used${creditsRemaining})`);
    if (response.credits_remaining !== undefined) {
      $.export("creditsRemaining", response.credits_remaining);
    }
    return listings;
  },
};
