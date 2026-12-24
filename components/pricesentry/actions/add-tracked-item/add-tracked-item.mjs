import pricesentry from "../../pricesentry.app.mjs";

export default {
  key: "pricesentry-add-tracked-item",
  name: "Add Tracked Item",
  description: "Add a public product URL to the connected PriceSentry workspace so it is checked for price, stock-out and MAP changes. The item counts toward the workspace SKU limit. [See the documentation](https://pricesentry.listingrail.com/openapi.json)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    pricesentry,
    sku: {
      type: "string",
      label: "SKU",
      description: "Merchant SKU for the product, e.g. `GRIND-PRO-BLK`.",
    },
    sourceUrl: {
      type: "string",
      label: "Product URL",
      description: "Public http or https product page to monitor, e.g. `https://shop.example.com/products/espresso-grinder`.",
    },
    label: {
      type: "string",
      label: "Label",
      description: "Human-readable product name, e.g. `Pro Espresso Grinder`. Defaults to the SKU.",
      optional: true,
    },
    expectedCurrency: {
      type: "string",
      label: "Expected Currency",
      description: "Three-letter ISO currency code expected on the product page, e.g. `USD`. Defaults to `USD`.",
      optional: true,
      default: "USD",
    },
    mapFloor: {
      type: "string",
      label: "MAP Floor",
      description: "Minimum advertised price floor used for MAP exception flags, e.g. `185.00`. Leave blank for no floor.",
      optional: true,
    },
    checkNow: {
      type: "boolean",
      label: "Check Now",
      description: "Run an immediate price check when the item is added, e.g. `false` to add the item without an immediate check. Defaults to `true`.",
      optional: true,
      default: true,
    },
  },
  async run({ $ }) {
    const data = {
      sku: this.sku,
      source_url: this.sourceUrl,
      expected_currency: this.expectedCurrency,
      check_now: this.checkNow,
    };
    if (this.label) {
      data.label = this.label;
    }
    if (this.mapFloor !== undefined && this.mapFloor !== null && String(this.mapFloor).trim() !== "") {
      data.map_floor = String(this.mapFloor).trim();
    }
    const response = await this.pricesentry.addTrackedItem({
      $,
      data,
    });
    const item = response.item || {};
    $.export("$summary", `Added tracked item ${item.sku || this.sku} (#${item.id})`);
    return response;
  },
};
