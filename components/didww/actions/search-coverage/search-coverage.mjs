import didww from "../../didww.app.mjs";

export default {
  key: "didww-search-coverage",
  name: "Search Coverage",
  description: "Find DID groups (areas) with phone numbers available to buy in a country, with their SKUs and prices. [See the documentation](https://doc.didww.com/api3/2026-11-19/coverage-resources/did-group/get-did-groups.html)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    didww,
    countryId: {
      propDefinition: [
        didww,
        "countryId",
      ],
    },
    areaName: {
      type: "string",
      label: "Area Name",
      description: "Only return DID groups whose area (city) name matches, e.g. `Berlin`.",
      optional: true,
    },
    features: {
      type: "string[]",
      label: "Features",
      description: "Only return DID groups that support all of these features.",
      optional: true,
      options: [
        "voice_in",
        "voice_out",
        "t38",
        "sms_in",
        "p2p",
        "a2p",
        "emergency",
        "cnam_out",
      ],
    },
    onlyAvailable: {
      type: "boolean",
      label: "Only Available",
      description: "Only return DID groups you can buy right now: numbers in stock, or groups that accept back-orders. Set to `false` to include unavailable groups too.",
      optional: true,
      default: true,
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "The maximum number of DID groups to return.",
      optional: true,
      default: 50,
      min: 1,
    },
  },
  async run({ $ }) {
    const params = {
      "filter[country.id]": this.countryId,
      "include": "stock_keeping_units",
    };
    if (this.onlyAvailable !== false) {
      params["filter[is_available]"] = true;
    }
    if (this.areaName) {
      params["filter[area_name]"] = this.areaName;
    }
    if (this.features?.length) {
      params["filter[features]"] = this.features.join(",");
    }

    const results = [];
    let pageNumber = 1;
    while (results.length < this.maxResults) {
      const response = await this.didww.listDidGroups({
        $,
        params: {
          ...params,
          "page[number]": pageNumber,
          "page[size]": 50,
        },
      });
      const skus = new Map(this.didww.getIncluded(response, "stock_keeping_units")
        .map((sku) => [
          sku.id,
          this.didww.flatten(sku),
        ]));
      for (const group of response.data) {
        const skuIds = group.relationships?.stock_keeping_units?.data?.map(({ id }) => id) ?? [];
        results.push({
          ...this.didww.flatten(group),
          stock_keeping_units: skuIds.map((id) => skus.get(id)).filter(Boolean),
        });
        if (results.length >= this.maxResults) {
          break;
        }
      }
      if (response.data.length < 50) {
        break;
      }
      pageNumber++;
    }

    $.export("$summary", `Found ${results.length} DID group${results.length === 1
      ? ""
      : "s"}`);
    return results;
  },
};
