import { ConfigurationError } from "@pipedream/platform";
import app from "../../receiptedit.app.mjs";

export default {
  key: "receiptedit-get-sales-tax-by-zip",
  name: "Get Sales Tax by ZIP",
  description: "Gets the combined US sales tax rate for a ZIP code from official state files, with the state, county, city and district parts."
    + " Use it to find the general sales tax rate to charge for an address in the US. It does not cover food, lodging or vehicle rates."
    + " Returns `rate_pct` (the rate for most of the ZIP), `rates` (each rate with its share when a ZIP crosses a boundary) and `accuracy` (`zip_plus_4`, `zip`, `estimate`, `statewide` or `state_only`; `state_only` means local taxes are not included)."
    + " Free and needs no API key. Sales tax data needs a visible attribution link to ReceiptEdit."
    + " Example: zip=`98101` returns 10.55% for Seattle, WA."
    + " [See the documentation](https://receiptedit.com/developers)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    zip: {
      type: "string",
      label: "ZIP Code",
      description: "5-digit US ZIP code, or ZIP+4, e.g. `98101` or `98101-2034`.",
    },
  },
  async run({ $ }) {
    const zip = String(this.zip).trim();
    if (!/^\d{5}(-?\d{4})?$/.test(zip)) {
      throw new ConfigurationError("ZIP Code must be a 5-digit US ZIP code, e.g. `98101` or `98101-2034`.");
    }
    const response = await this.app.getZipSalesTax({
      $,
      zip,
    });
    $.export("$summary", `Sales tax for ${response.zip}, ${response.state_code} is ${response.rate_pct}% (${response.accuracy})`);
    return response;
  },
};
