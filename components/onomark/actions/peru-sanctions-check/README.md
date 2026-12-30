# Overview

Check a document number (RUC or DNI) and/or a name against Peru's five official debarment and sanctions lists. Charges 20 credits.

Read the verdict carefully: `no_match` means only that there is no match in those five lists at their stated dates — it is not a general clearance. Confirmed matches and possible (unconfirmed) matches are returned separately.

# Example Use Cases

- Screen a Peruvian counterparty before signing or paying.
- Re-check a supplier list on a schedule and alert on new matches.

# Getting Started

Provide the **Document** (at least 8 digits) and/or the **Name** (normalised matching — case and accents are ignored).

# Troubleshooting

- **400 `document (min 8 digits) or name (min 3 chars) is required`** — the document is too short and no usable name was given.
