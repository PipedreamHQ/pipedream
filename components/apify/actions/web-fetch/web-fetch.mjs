import apify from "../../apify.app.mjs";
import {
  MAX_OUTPUT_BYTES, WEB_FETCH_FORMATS, WEB_FETCH_TRUNCATABLE_FORMATS,
} from "../../common/constants.mjs";
import {
  capFormats, parseObject, validateUrl,
} from "../../common/utils.mjs";

export default {
  key: "apify-web-fetch",
  name: "Web Fetch",
  description: "Fetches the content of a web page, PDF or file and returns it as markdown, HTML, plain text, links or raw content. It gets past bot protection and returns the content in a single step, which makes it a good fit for large language model (LLM) flows. To crawl multiple URLs or a whole website, use **Run Actor** with [Website Content Crawler](https://apify.com/apify/website-content-crawler) instead. [See the documentation](https://apify.com/apify/web-fetch)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    apify,
    url: {
      type: "string",
      label: "URL",
      description: "The URL of a web page, PDF, image or other file to fetch, e.g. `https://example.com/page`. Only `http://` and `https://` URLs are supported.",
    },
    formats: {
      type: "string[]",
      label: "Formats",
      description: `Which formats to return, any of \`markdown\`, \`html\`, \`text\`, \`links\` and \`raw\`, e.g. \`["markdown", "links"]\`. Markdown is recommended for AI agents and LLMs. A format that does not apply to the fetched content is returned empty, for example **Links** for an image. **Raw** works for any content type and is base64-encoded for binary content. To fit the step output limit, the returned content is capped at ${MAX_OUTPUT_BYTES / 1024} KB in total, shared between the selected formats: formats that fit are returned whole, longer **Markdown**, **HTML** and **Plain text** are truncated, and larger **Links**, **Raw** and page metadata are left out.`,
      options: WEB_FETCH_FORMATS,
      default: [
        "markdown",
      ],
    },
    headers: {
      type: "object",
      label: "Headers",
      description: "Additional HTTP headers to send to the target URL, e.g. `{\"Accept-Language\": \"fr-FR\"}` for localized content, or a session cookie the website expects.",
      optional: true,
    },
  },
  async run({ $ }) {
    const url = this.url?.trim();
    validateUrl(url);

    const response = await this.apify.webFetch({
      $,
      url,
      formats: this.formats?.length
        ? this.formats
        : [
          "markdown",
        ],
      headers: parseObject(this.headers, "Headers"),
    });
    // Every top-level field shares the output budget, so the whole output always fits.
    // Small fields (url, fetch, normal metadata) are kept whole; only the content formats
    // are truncated, and any other field that would not fit (e.g. huge metadata) is left out.
    const formats = WEB_FETCH_FORMATS.map(({ value }) => value);
    const output = capFormats(
      response,
      [
        ...formats,
        ...Object.keys(response).filter((key) => !formats.includes(key)),
      ],
      WEB_FETCH_TRUNCATABLE_FORMATS,
    );

    const status = output.fetch?.httpStatusCode;
    let summary = status
      ? `Fetched ${url} (HTTP ${status})`
      : `Fetched ${url}`;
    if (output.truncated) {
      const capped = output.truncatedFormats
        .map(({
          format, action,
        }) => `${format} ${action}`)
        .join(", ");
      summary += `. Content over the ${MAX_OUTPUT_BYTES / 1024} KB limit: ${capped}`;
    }
    $.export("$summary", summary);
    return output;
  },
};
