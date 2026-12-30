# Overview

Look up a UK company in the companies register by exact number or exact name, with persons with significant control and live officers. Charges 50 credits.

Dissolved companies are not in the register snapshot: a dissolved company answers `found: false` together with similar names, so treat `found: false` as "not in the snapshot", not as proof the company never existed.

# Example Use Cases

- Verify a UK supplier or client before onboarding.
- Enrich a CRM record with officers and persons with significant control.

# Getting Started

Provide the **Company Number** (takes priority, leading zeros are restored) or the exact **Company Name** as registered — at least one of the two.

# Troubleshooting

- **400 `company_number or name (min 2 chars) is required`** — both fields were empty or too short.
- **`found: false`** — no exact match in the snapshot; review the similar names returned before concluding the company does not exist.
