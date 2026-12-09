import { ConfigurationError } from "@pipedream/platform";
import staticbox from "../../staticbox.app.mjs";

export default {
  key: "staticbox-check-page",
  name: "Check a Page",
  description: "Open a page in your StaticBox browser and check for failed requests, console errors, broken images, and horizontal overflow. [Start a trial](https://staticbox.co/start?ref=pipedream_check). [See the documentation](https://staticbox.co/docs#2-open-a-page)",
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
      description: "Enter a full HTTP or HTTPS URL you have permission to check, such as `https://example.com/`.",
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
