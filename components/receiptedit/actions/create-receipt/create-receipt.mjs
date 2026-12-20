import app from "../../receiptedit.app.mjs";
import {
  asObject, compact, createdDocumentSummary, mergeParty, parseItems, parseNumber,
} from "../../common/utils.mjs";

export default {
  key: "receiptedit-create-receipt",
  name: "Create Receipt",
  description: "Makes a sales receipt, donation receipt or rent receipt for your own business as a PDF or PNG, in a thermal (till roll) or simple layout, and saves it to `/tmp` for later steps (email, cloud storage)."
    + " Needs a free API key (300 documents a month). Business names that match a brand from the ReceiptEdit template catalog are refused."
    + " Returns `download_url` (valid 24 hours), `filePath` in `/tmp`, `totals` and `document_id`."
    + " If the file cannot be saved to `/tmp`, the document is still created: `filePath` is null and `downloadError` says why."
    + " Example: seller `Elm Street Bakehouse`, items [`{\"description\": \"Sourdough loaf\", \"quantity\": 2, \"unit_price\": 6.5}`], tax rate `8.25`, payment method `Card`."
    + " [See the documentation](https://receiptedit.com/developers/receipt-api)",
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
          kind: "receipt",
        }),
      ],
      description: "The kind of receipt, e.g. `donation_receipt`. Defaults to `receipt`.",
    },
    layout: {
      propDefinition: [
        app,
        "layout",
        () => ({
          kind: "receipt",
        }),
      ],
      description: "Look of the receipt, e.g. `simple`. `thermal` looks like a till roll receipt, `simple` is a page. Defaults to `thermal`.",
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
    time: {
      type: "string",
      label: "Time",
      description: "Time printed next to the date, e.g. `14:05`.",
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
    tip: {
      type: "string",
      label: "Tip",
      description: "Tip amount added to the total, e.g. `2.50`.",
      optional: true,
    },
    paymentMethod: {
      type: "string",
      label: "Payment Method",
      description: "How the customer paid, up to 60 characters, e.g. `Card` or `Cash`.",
      optional: true,
    },
    amountPaid: {
      type: "string",
      label: "Amount Paid",
      description: "Defaults to the total. More than the total prints change, e.g. `20`.",
      optional: true,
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
      tax_id: this.sellerTaxId,
    });
    const buyer = mergeParty(extra.buyer, {
      name: this.buyerName,
    });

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
        time: this.time,
        tax_rate: parseNumber(this.taxRate, "Tax Rate"),
        tax_label: this.taxLabel,
        tip: parseNumber(this.tip, "Tip"),
        payment_method: this.paymentMethod,
        amount_paid: parseNumber(this.amountPaid, "Amount Paid"),
        notes: this.notes,
        seller,
        buyer,
        items: parseItems(this.items),
      }),
    };

    const response = await this.app.createDocument({
      $,
      kind: "receipts",
      data,
      idempotencyKey: this.idempotencyKey,
    });
    const result = await this.app.saveDocumentToTmp(response);
    $.export("$summary", createdDocumentSummary(result));
    return result;
  },
};
