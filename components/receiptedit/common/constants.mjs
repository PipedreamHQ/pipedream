export const BASE_URL = "https://receiptedit.com/api/v1";

export const DOCS_URL = "https://receiptedit.com/developers";

export const INVOICE_DOCUMENT_TYPES = [
  {
    label: "Invoice",
    value: "invoice",
  },
  {
    label: "Quote",
    value: "quote",
  },
  {
    label: "Estimate",
    value: "estimate",
  },
  {
    label: "Proforma Invoice",
    value: "proforma",
  },
  {
    label: "Credit Note",
    value: "credit_note",
  },
  {
    label: "Purchase Order",
    value: "purchase_order",
  },
  {
    label: "Packing Slip",
    value: "packing_slip",
  },
];

export const INVOICE_LAYOUTS = [
  "classic",
  "modern",
];

export const RECEIPT_DOCUMENT_TYPES = [
  {
    label: "Receipt",
    value: "receipt",
  },
  {
    label: "Donation Receipt",
    value: "donation_receipt",
  },
  {
    label: "Rent Receipt",
    value: "rent_receipt",
  },
];

export const RECEIPT_LAYOUTS = [
  "thermal",
  "simple",
];

export const FORMATS = [
  "pdf",
  "png",
];

export const LANGUAGES = [
  {
    label: "English",
    value: "en",
  },
  {
    label: "Spanish",
    value: "es",
  },
  {
    label: "French",
    value: "fr",
  },
  {
    label: "German",
    value: "de",
  },
  {
    label: "Portuguese",
    value: "pt",
  },
  {
    label: "Italian",
    value: "it",
  },
  {
    label: "Dutch",
    value: "nl",
  },
  {
    label: "Hindi",
    value: "hi",
  },
  {
    label: "Arabic",
    value: "ar",
  },
  {
    label: "Chinese (Simplified)",
    value: "zh",
  },
  {
    label: "Japanese",
    value: "ja",
  },
];

export const EINVOICE_FORMATS = [
  {
    label: "Factur-X (PDF with XML, EN 16931 profile)",
    value: "facturx",
  },
  {
    label: "ZUGFeRD 2 (PDF with XML, EN 16931 profile)",
    value: "zugferd",
  },
  {
    label: "XRechnung 3.0 (UBL XML)",
    value: "xrechnung",
  },
  {
    label: "XRechnung 3.0 (CII XML)",
    value: "xrechnung_cii",
  },
  {
    label: "Peppol BIS Billing 3.0 (UBL XML)",
    value: "peppol",
  },
];
