import app from "../../checkdomainrating.app.mjs";

export default {
  key: "checkdomainrating-rate-domains",
  name: "Rate Domains",
  description: "Gets the rating (0 to 100) of up to 100 domains in one request. Results come back in the order sent. [See the documentation](https://checkdomainrating.com/en/domain-rating-api)",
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
    domains: {
      propDefinition: [
        app,
        "domains",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.rateDomains({
      $,
      domains: this.domains,
    });
    const rated = (response.ratings || []).filter((row) => row.rating !== null).length;
    $.export("$summary", `Rated ${rated} of ${response.count} domain${response.count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
