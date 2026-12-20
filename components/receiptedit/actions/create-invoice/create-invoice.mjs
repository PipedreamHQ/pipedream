import app from "../../receiptedit.app.mjs";
import { EINVOICE_FORMATS } from "../../common/constants.mjs";
import {
  asObject, compact, createdDocumentSummary, mergeParty, parseItems, parseNumber,
} from "../../common/utils.mjs";

export default {
  key: "receiptedit-create-invoice",
  name: "Create Invoice",
  description: "Makes an invoice, quote, estimate, proforma invoice, credit note, purchase order or packing slip for your own business as a PDF or PNG, and saves it to `/tmp` for later steps (email, cloud storage)."
    + " Can also make EU e-invoices: Factur-X or ZUGFeRD PDFs, or XRechnung and Peppol BIS XML, checked against the official EN 16931 rules."
    + " Needs a free API key (300 documents a month). Business names that match a brand from the ReceiptEdit template catalog are refused."
    + " Returns `download_url` (valid 24 hours), `filePath` in `/tmp`, `totals` and `document_id`."
    + " If the file cannot be saved to `/tmp`, the document is still created: `filePath` is null and `downloadError` says why."
    + " Example: seller `Northwind Studio`, items [`{\"description\": \"Logo design\", \"quantity\": 1, \"unit_price\": 450}`], tax rate `8.25` makes a one line invoice with tax."
    + " [See the documentation](https://receiptedit.com/developers/invoice-api)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    app,
    documentType: {
      propDefinition: [
        app,
        "documentType",
        () => ({
          kind: "invoice",
        }),
      ],
      description: "The kind of document, e.g. `quote` or `credit_note`. Quotes, estimates, proforma invoices and purchase orders print no balance; packing slips print no prices. Defaults to `invoice`.",
    },
    layout: {
      propDefinition: [
        app,
        "layout",
        () => ({
          kind: "invoice",
        }),
      ],
      description: "Look of the document, e.g. `modern`. Defaults to `classic`.",
    },
    sellerName: {
      propDefinition: [
        app,
        "sellerName",
      ],
    },
    sellerAddress: {
      propDefinition: [
        app,
        "sellerAddress",
      ],
    },
    sellerEmail: {
      propDefinition: [
        app,
        "sellerEmail",
      ],
    },
    sellerTaxId: {
      propDefinition: [
        app,
        "sellerTaxId",
      ],
    },
    buyerName: {
      propDefinition: [
        app,
        "buyerName",
      ],
    },
    buyerAddress: {
      propDefinition: [
        app,
        "buyerAddress",
      ],
    },
    buyerEmail: {
      propDefinition: [
        app,
        "buyerEmail",
      ],
    },
    items: {
      propDefinition: [
        app,
        "items",
      ],
    },
    number: {
      propDefinition: [
        app,
        "number",
      ],
    },
    date: {
      propDefinition: [
        app,
        "date",
      ],
    },
    dueDate: {
      type: "string",
      label: "Due Date",
      description: "Due date (invoices) or delivery date (purchase orders) as `YYYY-MM-DD`, e.g. `2027-01-18`.",
      optional: true,
    },
    currency: {
      propDefinition: [
        app,
        "currency",
      ],
    },
    taxRate: {
      propDefinition: [
        app,
        "taxRate",
      ],
    },
    taxLabel: {
      propDefinition: [
        app,
        "taxLabel",
      ],
    },
    language: {
      propDefinition: [
        app,
        "language",
      ],
    },
    format: {
      propDefinition: [
        app,
        "format",
      ],
    },
    notes: {
      propDefinition: [
        app,
        "notes",
      ],
    },
    paymentDetails: {
      type: "string",
      label: "Payment Details",
      description: "How to pay, up to 500 characters, e.g. `Bank transfer to IBAN DE02 1203 0000 0000 2020 51, reference INV-1001`.",
      optional: true,
    },
    einvoiceFormat: {
      type: "string",
      label: "E-Invoice Format",
      description: "Makes an EU e-invoice instead of a plain file, e.g. `xrechnung` or `facturx`. E-invoices need net prices, a number, a date, and the seller and buyer `street`, `city`, `postal_code` and `country` (pass them as `seller` and `buyer` objects in Additional Fields). XRechnung also needs `einvoice.buyer_reference` and `einvoice.payment`.",
      options: EINVOICE_FORMATS,
      optional: true,
    },
    additionalFields: {
      propDefinition: [
        app,
        "additionalFields",
      ],
    },
    idempotencyKey: {
      propDefinition: [
        app,
        "idempotencyKey",
      ],
    },
    syncDir: {
      type: "dir",
      accessMode: "write",
      sync: true,
    },
  },
  async run({ $ }) {
    const extra = asObject(this.additionalFields);
    // Explicit props win over the same fields in Additional Fields;
    // extra fields such as `street` stay.
    const seller = mergeParty(extra.seller, {
      name: this.sellerName,
      address: this.sellerAddress,
      email: this.sellerEmail,
      tax_id: this.sellerTaxId,
    });
    const buyer = mergeParty(extra.buyer, {
      name: this.buyerName,
      address: this.buyerAddress,
      email: this.buyerEmail,
    });
    const einvoice = this.einvoiceFormat || extra.einvoice
      ? {
        ...asObject(extra.einvoice),
        ...(this.einvoiceFormat
          ? {
            format: this.einvoiceFormat,
          }
          : {}),
      }
      : undefined;

    // Explicit props win over Additional Fields, but unset props must not erase them.
    const data = {
      ...extra,
      ...compact({
        document_type: this.documentType,
        layout: this.layout,
        format: this.format,
        language: this.language,
        currency: this.currency,
        number: this.number,
        date: this.date,
        due_date: this.dueDate,
        tax_rate: parseNumber(this.taxRate, "Tax Rate"),
        tax_label: this.taxLabel,
        notes: this.notes,
        payment_details: this.paymentDetails,
        seller,
        buyer,
        items: parseItems(this.items),
        einvoice,
      }),
    };

    const response = await this.app.createDocument({
      $,
      kind: "invoices",
      data,
      idempotencyKey: this.idempotencyKey,
    });
    const result = await this.app.saveDocumentToTmp(response);
    $.export("$summary", createdDocumentSummary(result));
    return result;
  },
};
