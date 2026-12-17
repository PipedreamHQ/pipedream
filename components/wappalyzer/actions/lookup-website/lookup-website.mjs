import wappalyzer from "../../wappalyzer.app.mjs";

export default {
  key: "wappalyzer-lookup-website",
  name: "Look Up Website",
  description: "Identify technologies used by a website with API v3. [See the documentation](https://www.wappalyzer.com/docs/api/v3/lookups)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    wappalyzer,
    website: {
      type: "string",
      label: "Website",
      description: "A domain or URL, such as store.example.",
    },
    idempotencyKey: {
      propDefinition: [
        wappalyzer,
        "idempotencyKey",
      ],
    },
  },
  async run({ $ }) {
    const result = await this.wappalyzer.postV3({
      $,
      path: "lookups",
      data: {
        targets: [this.website],
      },
      idempotencyKey: this.idempotencyKey,
    });
    $.export("$summary", "Completed Wappalyzer look up website request.");
    return result;
  },
};
