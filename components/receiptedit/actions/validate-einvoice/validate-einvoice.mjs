import { getFileStream } from "@pipedream/platform";
import app from "../../receiptedit.app.mjs";

const MAX_BYTES = 10 * 1024 * 1024;

async function readStream(stream) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > MAX_BYTES) {
      throw new Error("The file is larger than 10 MB.");
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export default {
  key: "receiptedit-validate-einvoice",
  name: "Validate E-Invoice",
  description: "Checks an e-invoice file against the official rules: XRechnung, Peppol BIS Billing 3.0, EN 16931 UBL or CII XML, or a Factur-X / ZUGFeRD PDF (up to 10 MB)."
    + " It runs the XSD schema and the official Schematron rules (CEN EN 16931, KoSIT XRechnung, Peppol BIS Billing 3.0, Factur-X)."
    + " Use it to check an e-invoice before sending it or after receiving it. Free, needs no API key, 20 checks a minute, and the file is not stored."
    + " Returns `valid`, `format`, `checks`, and `errors` and `warnings` with the rule ID and message."
    + " Example: file `/tmp/invoice.xml` returns `valid: true` and format `XRechnung (UBL)`."
    + " [See the documentation](https://receiptedit.com/e-invoice-validator)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    file: {
      type: "string",
      label: "File Path or URL",
      description: "The e-invoice file: a path in `/tmp` (e.g. `/tmp/invoice.xml`) or a public URL to an XML or PDF file.",
    },
    syncDir: {
      type: "dir",
      accessMode: "read",
      sync: true,
      optional: true,
    },
  },
  async run({ $ }) {
    const data = await readStream(await getFileStream(this.file));
    const isPdf = data.subarray(0, 4).toString("latin1") === "%PDF";
    const response = await this.app.validateEInvoice({
      $,
      data,
      contentType: isPdf
        ? "application/pdf"
        : "application/xml",
    });
    const errors = response.errors?.length || 0;
    $.export("$summary", response.valid
      ? `The e-invoice is valid (${response.format})`
      : `The e-invoice is not valid: ${errors} error${errors === 1
        ? ""
        : "s"} (${response.format || "unknown format"})`);
    return response;
  },
};
