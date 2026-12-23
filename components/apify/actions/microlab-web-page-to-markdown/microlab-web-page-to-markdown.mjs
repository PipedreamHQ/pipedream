import apify from "../../apify.app.mjs";
import { ConfigurationError } from "@pipedream/platform";
import {
  MICROLAB_ACTORS, runSync, toList,
} from "../../common/microlab.mjs";

export default {
  key: "apify-microlab-web-page-to-markdown",
  name: "Web Page to Markdown (for LLMs / RAG)",
  description: "Fetches web pages and returns clean Markdown of the main content with title and language, optionally split into overlapping chunks for RAG. Runs the [HTML to Markdown actor](https://apify.com/dealerstealer/html-to-markdown) on Apify, about $0.0003 per page. [See the documentation](https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    apify,
    urls: {
      type: "string[]",
      label: "URLs",
      description: "Web pages to convert, e.g. `https://example.com/pricing`.",
    },
    mode: {
      type: "string",
      label: "Mode",
      description: "`article` keeps only the main content; `full` converts the whole page.",
      options: [
        "article",
        "full",
      ],
      default: "article",
      optional: true,
    },
    chunkSize: {
      type: "integer",
      label: "Chunk Size",
      description: "Split each page into chunks of about this many characters (10% overlap). Leave empty for no chunks.",
      optional: true,
      min: 200,
    },
  },
  async run({ $ }) {
    const urls = toList(this.urls);
    if (!urls.length) {
      throw new ConfigurationError("Add at least one URL.");
    }
    const input = {
      urls,
      mode: this.mode || "article",
      outputFormat: "markdown",
      dedupe: true,
    };
    if (this.chunkSize) {
      input.chunkSize = this.chunkSize;
      input.chunkOverlap = Math.floor(this.chunkSize / 10);
    }
    const items = await runSync($, this.apify, MICROLAB_ACTORS.webPageToMarkdown, input);
    $.export("$summary", `Converted ${items.length} page${items.length === 1
      ? ""
      : "s"} to Markdown`);
    return items;
  },
};
