import { ConfigurationError } from "@pipedream/platform";
import tinyfish from "../../tinyfish.app.mjs";
import { parseJsonObject } from "../../common/utils.mjs";

export default {
  key: "tinyfish-run-web-agent",
  name: "Run Web Agent",
  description: "Start a TinyFish Web Agent run that opens a URL in a hosted browser and completes a goal written in plain language, such as clicking, filling forms, navigating or extracting data."
    + " Returns a `run_id` right away; the run continues in the background. Use **Get Run** with that `run_id` to check the status and read the result."
    + " If you only need to read page content, **Fetch Pages** is faster."
    + " [See the documentation](https://docs.tinyfish.ai/tinyagent/api/agent/index)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    tinyfish,
    url: {
      type: "string",
      label: "URL",
      description: "The website URL where the agent starts, e.g. `https://example.com`.",
    },
    goal: {
      type: "string",
      label: "Goal",
      description: "What the agent should do, in plain language, e.g. `Find the pricing page and extract all plan names and prices`.",
    },
    outputSchema: {
      type: "object",
      label: "Output Schema",
      description: "Optional JSON schema for the result, so every run returns the same fields, e.g. `{\"type\": \"object\", \"properties\": {\"title\": {\"type\": \"string\"}}, \"required\": [\"title\"]}`."
        + " [See supported schema fields](https://docs.tinyfish.ai/tinyagent/explanation/why-output-schema)",
      optional: true,
    },
    browserProfile: {
      type: "string",
      label: "Browser Profile",
      description: "Browser runtime. One of `lite` (standard, default) or `stealth` (anti-detection), e.g. `stealth`.",
      options: [
        {
          label: "Lite (Standard)",
          value: "lite",
        },
        {
          label: "Stealth (Anti-Detection)",
          value: "stealth",
        },
      ],
      optional: true,
    },
    proxyCountryCode: {
      type: "string",
      label: "Proxy Country Code",
      description: "Route the run through a TinyFish proxy in this country, as an ISO 3166-1 alpha-2 code, e.g. `US` or `DE`. Leave empty to use the default connection.",
      optional: true,
    },
  },
  async run({ $ }) {
    let outputSchema;
    try {
      outputSchema = parseJsonObject(this.outputSchema);
    } catch {
      throw new ConfigurationError("Output Schema must be a valid JSON object.");
    }
    const response = await this.tinyfish.runWebAgent({
      $,
      data: {
        url: this.url,
        goal: this.goal,
        output_schema: outputSchema,
        browser_profile: this.browserProfile,
        proxy_config: this.proxyCountryCode
          ? {
            enabled: true,
            country_code: this.proxyCountryCode,
          }
          : undefined,
        api_integration: "pipedream",
      },
    });
    $.export("$summary", response?.run_id
      ? `Started Web Agent run ${response.run_id}. Use Get Run to read the result.`
      : "Started Web Agent run");
    return response;
  },
};
