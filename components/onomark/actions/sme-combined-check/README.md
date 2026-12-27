# Overview

Run the SME combined check in one call: EU VAT number validation, IBAN structure validation, email format and mail server check, plus company data. Charges 20 credits — cheaper and simpler than calling the three validations separately when you need them together.

# Example Use Cases

- Vet a new EU supplier at onboarding: VAT, bank account and contact email in one step.
- Clean a batch of customer records with one call per record.

# Getting Started

Enter the **VAT Country Code** and **VAT Number**, the **IBAN** and the **Email**. To receive the official VIES consultation number, also provide your own country code and VAT number in the optional requester fields (your VAT number must be real — VIES rejects fictitious requester numbers).

# Troubleshooting

- **400 `vat, iban and email are required`** — one of the three required inputs was empty.
- **VAT shows as not valid with a requester set** — check that the requester VAT number is a real one; VIES rejects fictitious requester numbers.
