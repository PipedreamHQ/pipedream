import seltz from "../../seltz.app.mjs";

export default {
  key: "seltz-fetch-urls",
  name: "Fetch URLs",
  description: "Get the main content of up to 20 web pages as Markdown. [See the documentation](https://docs.seltz.ai/api-reference/fetch)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    seltz,
    urls: {
      type: "string[]",
      label: "URLs",
      description: "The pages to fetch, as absolute `http` or `https` URLs. At most 20, no duplicates. Example: `[\"https://example.com/article\"]`",
    },
    maxAgeSeconds: {
      type: "integer",
      label: "Max Age (Seconds)",
      description: "How old a stored copy of a page may be before Seltz fetches it live. `0` always fetches live. Leave empty to accept a stored copy of any age. Example: `3600`",
      optional: true,
      min: 0,
    },
  },
  async run({ $ }) {
    const response = await this.seltz.fetchUrls({
      $,
      data: {
        urls: this.urls,
        max_age_seconds: this.maxAgeSeconds,
      },
    });
    const results = response.results ?? [];
    const ok = results.filter((r) => r.status === "ok").length;
    $.export("$summary", `Successfully fetched ${ok} of ${results.length} URL${results.length === 1
      ? ""
      : "s"}`);
    return results;
  },
};
