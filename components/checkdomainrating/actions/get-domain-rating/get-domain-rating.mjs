import app from "../../checkdomainrating.app.mjs";

export default {
  key: "checkdomainrating-get-domain-rating",
  name: "Get Domain Rating",
  description: "Gets the rating (0 to 100) of one domain. A URL is reduced to its domain. [See the documentation](https://checkdomainrating.com/en/domain-rating-api)",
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
    domain: {
      type: "string",
      label: "Domain",
      description: "A domain or URL, e.g. `example.com` or `https://www.example.com/page`.",
    },
  },
  async run({ $ }) {
    const response = await this.app.rateDomains({
      $,
      domains: [
        this.domain,
      ],
    });
    const [
      result,
    ] = response.ratings || [];
    if (!result || result.domain === null) {
      $.export("$summary", `"${this.domain}" is not a domain that can be rated`);
    } else if (result.rating === null) {
      $.export("$summary", `${result.domain} has no rating yet`);
    } else {
      $.export("$summary", `${result.domain} has a rating of ${result.rating}`);
    }
    return {
      ...result,
      month: response.month,
      generated_at: response.generated_at,
    };
  },
};
