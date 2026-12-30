import { ConfigurationError } from "@pipedream/platform";
import quickbooks from "../../quickbooks.app.mjs";
import { parseLineItems } from "../../common/utils.mjs";

const DETAIL_TYPES = [
  "SalesItemLineDetail",
  "GroupLineDetail",
  "DescriptionOnly",
];

export default {
  key: "quickbooks-create-invoice",
  name: "Create Invoice",
  description: "Creates a QuickBooks invoice for an existing customer with one or more line items, and returns the created Invoice resource (`Invoice.Id`, `DocNumber`, `TotalAmt`, `SyncToken`, `Line[]`)."
    + " Use **List Customer Reference Options** or **Search Customers** to get `customerRefValue`, and **List Currency Code Options** for `currencyRefValue`."
    + " To change an existing invoice use **Update Invoice** or **Sparse Update Invoice**; to email one use **Send Invoice**; to cancel one use **Void Invoice**; for a quote use **Create Estimate**; for a sale already paid in full use **Create Sales Receipt**."
    + " Omit `currencyRefValue` to use the customer's own currency. Each line item's `DetailType` must be `SalesItemLineDetail`, `GroupLineDetail` or `DescriptionOnly`."
    + " Example: customerRefValue=`165`, txnDate=`2026-12-30`, lineItems=[`{\"DetailType\":\"SalesItemLineDetail\",\"Amount\":250,\"SalesItemLineDetail\":{\"ItemRef\":{\"value\":\"1\"},\"Qty\":1,\"UnitPrice\":250}}`] → the new invoice with its Id and total."
    + " [See the documentation](https://developer.intuit.com/app/developer/qbo/docs/api/accounting/all-entities/invoice#create-an-invoice)",
  version: "1.0.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    quickbooks,
    customerRefValue: {
      type: "string",
      label: "Customer Reference",
      description: "ID of the customer to invoice. Use **List Customer Reference Options** or **Search Customers** to get it, e.g. `165`.",
    },
    lineItems: {
      type: "string[]",
      label: "Line Items",
      description: "Line items as JSON object strings, one per array entry. `DetailType` must be `SalesItemLineDetail`, `GroupLineDetail` or `DescriptionOnly`. Use **Search Items** to get an item ID. E.g. `{\"DetailType\":\"SalesItemLineDetail\",\"Amount\":250.00,\"SalesItemLineDetail\":{\"ItemRef\":{\"value\":\"1\"},\"Qty\":1,\"UnitPrice\":250.00}}`.",
    },
    currencyRefValue: {
      type: "string",
      label: "Currency Code",
      description: "3-letter ISO 4217 currency code for the invoice, e.g. `CAD`. Use **List Currency Code Options** to get valid codes. Omit to use the customer's own currency.",
      optional: true,
    },
    txnDate: {
      type: "string",
      label: "Transaction Date",
      description: "Invoice date in `YYYY-MM-DD` format, e.g. `2026-12-30`. Defaults to today in QuickBooks if omitted.",
      optional: true,
    },
    billEmail: {
      type: "string",
      label: "Bill Email",
      description: "Billing email address to save on the invoice, e.g. `billing@example.com`. This does not send the invoice; use **Send Invoice** after creating it.",
      optional: true,
    },
    dueDate: {
      type: "string",
      label: "Due Date",
      description: "Date when payment is due, in `YYYY-MM-DD` format, e.g. `2027-01-29`.",
      optional: true,
    },
    allowOnlineCreditCardPayment: {
      type: "boolean",
      label: "Allow Online Credit Card Payment",
      description: "Whether the customer can pay this invoice online by credit card, e.g. `true`.",
      optional: true,
    },
    allowOnlineACHPayment: {
      type: "boolean",
      label: "Allow Online Bank Transfer Payment",
      description: "Whether the customer can pay this invoice online by bank transfer (ACH), e.g. `true`.",
      optional: true,
    },
    docNumber: {
      type: "string",
      label: "Document Number",
      description: "Reference number for the invoice, e.g. `INV-1001`.",
      optional: true,
    },
    billAddr: {
      type: "object",
      label: "Billing Address",
      description: "Billing address, e.g. `{\"Line1\":\"123 Main St\",\"City\":\"Toronto\",\"CountrySubDivisionCode\":\"ON\",\"PostalCode\":\"M5V 2T6\"}`.",
      optional: true,
    },
    shipAddr: {
      type: "object",
      label: "Shipping Address",
      description: "Shipping address, in the same format as the billing address, e.g. `{\"Line1\":\"123 Main St\",\"City\":\"Toronto\"}`.",
      optional: true,
    },
    trackingNum: {
      type: "string",
      label: "Tracking Number",
      description: "Shipping tracking number, e.g. `1Z999AA10123456784`.",
      optional: true,
    },
    privateNote: {
      type: "string",
      label: "Private Note",
      description: "Private note for internal use, e.g. `Matches PO 4421`.",
      optional: true,
    },
    customerMemo: {
      type: "string",
      label: "Customer Memo",
      description: "Memo visible to the customer, e.g. `Thank you for your business.`",
      optional: true,
    },
    taxCodeId: {
      type: "string",
      label: "Tax Code ID",
      description: "ID of the sales tax code for the whole invoice, e.g. `5`. US QuickBooks companies only. Use **List Tax Code ID Options** to get it, and also set `\"TaxCodeRef\":{\"value\":\"TAX\"}` inside `SalesItemLineDetail` on each taxable line in `lineItems`. For non-US companies, omit this and set each line's `TaxCodeRef` to a tax code ID instead, e.g. `\"TaxCodeRef\":{\"value\":\"5\"}`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const lines = parseLineItems(this.lineItems);
    if (!lines?.length) {
      throw new ConfigurationError("`lineItems` must contain at least one line item.");
    }
    lines.forEach((line) => {
      if (!DETAIL_TYPES.includes(line.DetailType)) {
        throw new ConfigurationError("Line Item DetailType must be `SalesItemLineDetail`, `GroupLineDetail`, or `DescriptionOnly`");
      }
    });

    const params = {};
    const data = {
      Line: lines,
      CustomerRef: {
        value: this.customerRefValue,
      },
      TxnDate: this.txnDate,
      DueDate: this.dueDate,
      AllowOnlineCreditCardPayment: this.allowOnlineCreditCardPayment,
      AllowOnlineACHPayment: this.allowOnlineACHPayment,
      DocNumber: this.docNumber,
      BillAddr: this.billAddr,
      ShipAddr: this.shipAddr,
      TrackingNum: this.trackingNum,
      PrivateNote: this.privateNote,
    };

    if (this.billEmail) {
      params.include = "invoiceLink";
      data.BillEmail = {
        Address: this.billEmail,
      };
    }
    if (this.currencyRefValue) {
      data.CurrencyRef = {
        value: this.currencyRefValue,
      };
    }
    if (this.customerMemo) {
      data.CustomerMemo = {
        value: this.customerMemo,
      };
    }
    if (this.taxCodeId) {
      data.TxnTaxDetail = {
        TxnTaxCodeRef: {
          value: this.taxCodeId,
        },
      };
    }

    const response = await this.quickbooks.createInvoice({
      $,
      params,
      data,
    });

    if (!response?.Invoice?.Id) {
      throw new Error(`QuickBooks did not return an invoice ID, so the invoice may not have been created. Response: ${JSON.stringify(response?.Fault ?? response)}`);
    }

    $.export("$summary", `Successfully created invoice with ID ${response.Invoice.Id}`);

    return response;
  },
};
