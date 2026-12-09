import { ConfigurationError } from "@pipedream/platform";
import staticbox from "../../staticbox.app.mjs";

export default {
  key: "staticbox-check-page",
  name: "Check a Page",
  description: "Open a page in your StaticBox browser and check for failed requests, console errors, broken images, and horizontal overflow. [Start a trial](https://staticbox.co/start?ref=pipedream_check)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    staticbox,
    url: {
      type: "string",
      label: "Page URL",
      description: "The full HTTP or HTTPS URL of a page you have permission to check.",
    },
  },
  async run({ $ }) {
    const url = URL.canParse(this.url) ? new URL(this.url) : null;
    if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) {
      throw new ConfigurationError("Enter a full HTTP or HTTPS page URL.");
    }
    const result = await this.staticbox.checkPage({
      $,
      url: url.href,
    });
    $.export("$summary", `Checked page with HTTP status ${result.status}.`);
    return result;
  },
};
