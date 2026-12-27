# Overview

Validate an IBAN's structure: country format and check digits. Charges 1 credit. This confirms the IBAN is well-formed; it does not confirm the account exists or belongs to a given person.

# Example Use Cases

- Reject mistyped IBANs in a payment form before a failed transfer.
- Clean bank details in a supplier database.

# Getting Started

Enter the **IBAN**, with or without spaces.

# Troubleshooting

- **400 `iban is required`** — the IBAN field was empty.
