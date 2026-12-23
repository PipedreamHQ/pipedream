import apify from "../../apify.app.mjs";
import { ConfigurationError } from "@pipedream/platform";
import {
  MICROLAB_ACTORS, runSync, toList,
} from "../../common/microlab.mjs";

export default {
  key: "apify-microlab-pdf-to-text",
  name: "Extract Text from PDF URLs",
  description: "Downloads PDFs by URL and returns their text, page count and metadata, ready for an LLM, a RAG index or a spreadsheet. Runs the [PDF to Text actor](https://apify.com/dealerstealer/pdf-to-text-extractor) on Apify, about $0.002 per PDF. [See the documentation](https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    apify,
    pdfUrls: {
      type: "string[]",
      label: "PDF URLs",
      description: "Public URLs of PDF files, e.g. `https://www.irs.gov/pub/irs-pdf/fw9.pdf`.",
    },
    pageRange: {
      type: "string",
      label: "Page Range",
      description: "Only extract these pages, e.g. `1-3,5`. Leave empty for all pages.",
      optional: true,
    },
    maxCharsPerPdf: {
      type: "integer",
      label: "Max Characters per PDF",
      description: "Cut the text of each PDF to this many characters.",
      optional: true,
      min: 100,
    },
  },
  async run({ $ }) {
    const pdfUrls = toList(this.pdfUrls);
    if (!pdfUrls.length) {
      throw new ConfigurationError("Add at least one PDF URL.");
    }
    const input = {
      pdfUrls,
      dedupe: true,
    };
    if (this.pageRange) input.pageRange = this.pageRange;
    if (this.maxCharsPerPdf) input.maxCharsPerPdf = this.maxCharsPerPdf;
    const items = await runSync($, this.apify, MICROLAB_ACTORS.pdfToText, input);
    $.export("$summary", `Extracted text from ${items.length} PDF${items.length === 1
      ? ""
      : "s"}`);
    return items;
  },
};
