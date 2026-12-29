import { ConfigurationError } from "@pipedream/platform";
import tinyfish from "../../tinyfish.app.mjs";
import { FETCH_MAX_URLS } from "../../common/constants.mjs";

export default {
  key: "tinyfish-fetch-pages",
  name: "Fetch Pages",
  description: "Read up to 10 web pages and return each one's content as clean markdown, HTML or a JSON document tree."
    + " Pages that need JavaScript are rendered in a browser, so this works on dynamic sites."
    + " Pages that could not be read are listed separately in `errors`, while the others still come back."
    + " Use **Search** first if you need to find the URLs. For tasks that need clicking, filling forms or logging in, use **Run Web Agent**."
    + " [See the documentation](https://docs.tinyfish.ai/tinyfetch/api/fetch)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    tinyfish,
    urls: {
      type: "string[]",
      label: "URLs",
      description: "The pages to read, 1 to 10 URLs, e.g. `[\"https://example.com\", \"https://docs.tinyfish.ai\"]`.",
    },
    format: {
      type: "string",
      label: "Format",
      description: "Output format for each page's `text`. One of `markdown` (default), `html` or `json`, e.g. `markdown`.",
      options: [
        {
          label: "Markdown",
          value: "markdown",
        },
        {
          label: "HTML",
          value: "html",
        },
        {
          label: "JSON",
          value: "json",
        },
      ],
      optional: true,
    },
    links: {
      type: "boolean",
      label: "Include Links",
      description: "Include the URLs of links found on each page, e.g. `true`.",
      optional: true,
    },
    imageLinks: {
      type: "boolean",
      label: "Include Image Links",
      description: "Include the URLs of images found on each page, e.g. `true`.",
      optional: true,
    },
    freshContent: {
      type: "boolean",
      label: "Prefer Live Fetch",
      description: "Prefer a live fetch instead of a cached copy, e.g. `true`.",
      optional: true,
    },
    includeSelectors: {
      type: "string[]",
      label: "Include Selectors",
      description: "CSS selectors that limit extraction to matching elements, 1 to 20, e.g. `[\"article\", \"main\"]`.",
      optional: true,
    },
    excludeSelectors: {
      type: "string[]",
      label: "Exclude Selectors",
      description: "CSS selectors for elements to remove before extraction, 1 to 20, e.g. `[\"nav\", \"footer\"]`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const urls = (this.urls ?? []).map((u) => String(u).trim()).filter(Boolean);
    if (!urls.length) {
      throw new ConfigurationError("Add at least one URL to fetch.");
    }
    if (urls.length > FETCH_MAX_URLS) {
      throw new ConfigurationError(`Fetch accepts at most ${FETCH_MAX_URLS} URLs per run. Split the list across several steps.`);
    }
    const response = await this.tinyfish.fetchPages({
      $,
      data: {
        urls,
        format: this.format,
        links: this.links,
        image_links: this.imageLinks,
        ttl: this.freshContent
          ? 0
          : undefined,
        include_selectors: this.includeSelectors,
        exclude_selectors: this.excludeSelectors,
      },
    });
    const ok = Array.isArray(response?.results)
      ? response.results.length
      : 0;
    const failed = Array.isArray(response?.errors)
      ? response.errors.length
      : 0;
    $.export("$summary", `Fetched ${ok} page${ok === 1
      ? ""
      : "s"}${failed
      ? `, ${failed} could not be read`
      : ""}`);
    return response;
  },
};
