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
      description: "A domain or URL, e.g. `store.example`.",
    },
    idempotencyKey: {
      propDefinition: [
        wappalyzer,
        "idempotencyKey",
      ],
    },
  },
  async run({ $ }) {
    const result = await this.wappalyzer.lookupWebsite({
      $,
      website: this.website,
      idempotencyKey: this.idempotencyKey,
    });
    const item = result?.items?.[0];
    const reason = item?.reason
      ? `: ${item.reason}`
      : "";
    $.export("$summary", item?.status === "ok"
      ? `Found ${item.technologies?.length ?? 0} technologies for ${this.website}.`
      : `Lookup for ${this.website}: ${item?.status ?? "unknown"}${reason}`);
    return result;
  },
};
