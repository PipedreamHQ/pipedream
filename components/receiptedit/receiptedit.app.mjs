import {
  axios, getFileStream,
} from "@pipedream/platform";
import { randomUUID } from "crypto";
import {
  createWriteStream, existsSync,
} from "fs";
import { pipeline } from "stream/promises";
import {
  BASE_URL,
  FORMATS,
  INVOICE_DOCUMENT_TYPES,
  INVOICE_LAYOUTS,
  LANGUAGES,
  RECEIPT_DOCUMENT_TYPES,
  RECEIPT_LAYOUTS,
} from "./common/constants.mjs";
import { splitFileName } from "./common/utils.mjs";

export default {
  type: "app",
  app: "receiptedit",
  propDefinitions: {
    documentType: {
      type: "string",
      label: "Document Type",
      description: "The kind of document to make, e.g. `invoice` or `receipt`.",
      optional: true,
      options({ kind }) {
        return kind === "receipt"
          ? RECEIPT_DOCUMENT_TYPES
          : INVOICE_DOCUMENT_TYPES;
      },
    },
    layout: {
      type: "string",
      label: "Layout",
      description: "Look of the document, e.g. `classic` or `thermal`.",
      optional: true,
      options({ kind }) {
        return kind === "receipt"
          ? RECEIPT_LAYOUTS
          : INVOICE_LAYOUTS;
      },
    },
    sellerName: {
      type: "string",
      label: "Seller Name",
      description: "Your business name, printed at the top, e.g. `Northwind Studio`. Names of brands from the ReceiptEdit template catalog are refused.",
    },
    sellerAddress: {
      type: "string",
      label: "Seller Address",
      description: "Your address, up to 6 lines separated by `\\n`, e.g. `12 Harbor Road\\nPortland, OR 97201`.",
      optional: true,
    },
    sellerEmail: {
      type: "string",
      label: "Seller Email",
      description: "Email printed under your address, e.g. `billing@example.com`.",
      optional: true,
    },
    sellerTaxId: {
      type: "string",
      label: "Seller Tax ID",
      description: "VAT, GST, EIN or other tax number to print, e.g. `DE123456789`.",
      optional: true,
    },
    buyerName: {
      type: "string",
      label: "Buyer Name",
      description: "The customer, e.g. `Contoso Ltd`.",
      optional: true,
    },
    buyerAddress: {
      type: "string",
      label: "Buyer Address",
      description: "The customer's address, up to 6 lines separated by `\\n`, e.g. `400 Market Street\\nDenver, CO 80202`.",
      optional: true,
    },
    buyerEmail: {
      type: "string",
      label: "Buyer Email",
      description: "The customer's email, printed on the document, e.g. `accounts@contoso.example`.",
      optional: true,
    },
    items: {
      type: "string[]",
      label: "Items",
      description: "One JSON object per line item, with `description` (required), `quantity` (default 1) and `unit_price`. Optional: `unit`, `tax_rate`, `taxable`, `discount`, `discount_percent`. Example: `{\"description\": \"Logo design\", \"quantity\": 1, \"unit_price\": 450}`. Up to 100 items.",
    },
    number: {
      type: "string",
      label: "Number",
      description: "Document number, up to 40 characters, e.g. `INV-1001`.",
      optional: true,
    },
    date: {
      type: "string",
      label: "Date",
      description: "Document date as `YYYY-MM-DD`, e.g. `2026-12-19`. Defaults to today.",
      optional: true,
    },
    currency: {
      type: "string",
      label: "Currency",
      description: "ISO 4217 code, e.g. `USD`, `EUR` or `INR`. Defaults to `USD`.",
      optional: true,
    },
    language: {
      type: "string",
      label: "Language",
      description: "Language of the printed labels, e.g. `de` for German. Your own text prints as sent. Defaults to `en` (English).",
      optional: true,
      options: LANGUAGES,
    },
    format: {
      type: "string",
      label: "File Format",
      description: "File to make, e.g. `png`. Defaults to `pdf`.",
      optional: true,
      options: FORMATS,
    },
    taxRate: {
      type: "string",
      label: "Tax Rate (%)",
      description: "One tax for the whole document, in percent from 0 to 100, e.g. `8.25`. Lines can override it with their own `tax_rate`.",
      optional: true,
    },
    taxLabel: {
      type: "string",
      label: "Tax Label",
      description: "Name of the tax printed on the document, e.g. `Sales tax` or `VAT`. Defaults to `Tax`.",
      optional: true,
    },
    notes: {
      type: "string",
      label: "Notes",
      description: "Text printed at the bottom, up to 1000 characters, e.g. `Thank you for your business.`",
      optional: true,
    },
    additionalFields: {
      type: "object",
      label: "Additional Fields",
      description: "Any other request fields from the API reference, merged into the request body, e.g. `{\"discount_percent\": 10, \"shipping\": 15, \"accent_color\": \"#0f766e\"}`. [See the documentation](https://receiptedit.com/developers/invoice-api)",
      optional: true,
    },
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "Any unique value, up to 100 characters, e.g. `order-1001`. Retrying with the same key and body within 24 hours returns the same document and does not count again, so set one (for example from your order ID) when the step may be retried. A random key is used when empty.",
      optional: true,
    },
  },
  methods: {
    _headers(headers = {}) {
      const apiKey = this.$auth?.api_key;
      return {
        ...(apiKey
          ? {
            Authorization: `Bearer ${apiKey}`,
          }
          : {}),
        ...headers,
      };
    },
    async _makeRequest({
      $ = this, path, headers, ...opts
    }) {
      try {
        return await axios($, {
          url: `${BASE_URL}${path}`,
          headers: this._headers(headers),
          ...opts,
        });
      } catch (error) {
        const data = error?.response?.data;
        const apiError = data?.error;
        if (apiError && typeof apiError === "object") {
          const field = apiError.field
            ? ` (field: ${apiError.field})`
            : "";
          const rules = Array.isArray(apiError.details) && apiError.details.length
            ? ` Failed rules: ${apiError.details.map((d) => `${d.rule}: ${d.message}`).join("; ")}`
            : "";
          throw new Error(`ReceiptEdit ${apiError.code}: ${apiError.message}${field}${rules}`);
        }
        if (typeof apiError === "string") {
          throw new Error(`ReceiptEdit ${apiError}: ${data.message || "Request failed"}`);
        }
        throw error;
      }
    },
    getZipSalesTax({
      zip, ...opts
    }) {
      return this._makeRequest({
        path: `/sales-tax/zip/${encodeURIComponent(zip)}`,
        ...opts,
      });
    },
    createDocument({
      kind, data, idempotencyKey, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/${kind}`,
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey || randomUUID(),
        },
        data: {
          ...data,
          output: "link",
        },
        ...opts,
      });
    },
    validateEInvoice({
      data, contentType, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: "/einvoices/validate",
        headers: {
          "Content-Type": contentType,
        },
        data,
        maxBodyLength: Infinity,
        ...opts,
      });
    },
    async downloadToTmp(url, fileName) {
      const {
        base, ext,
      } = splitFileName(fileName);
      let filePath = `/tmp/${base}${ext}`;
      for (let n = 2; existsSync(filePath); n += 1) {
        filePath = `/tmp/${base}-${n}${ext}`;
      }
      const stream = await getFileStream(url);
      await pipeline(stream, createWriteStream(filePath));
      return filePath;
    },
    async saveDocumentToTmp(response) {
      // The document already exists. If the download fails, keep the response and report why.
      try {
        return {
          ...response,
          filePath: await this.downloadToTmp(response.download_url, response.file_name),
        };
      } catch (error) {
        return {
          ...response,
          filePath: null,
          downloadError: error?.message || String(error),
        };
      }
    },
  },
};
