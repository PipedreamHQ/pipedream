# Overview

TarifaOficio USA provides free, keyless pricing for 10 US home-service trades across all 50 states and drafts English, Spanish or bilingual contractor quotes. It combines BLS OEWS wage data, BEA Regional Price Parities and 2026 state minimum wage floors into low, mid and high flat-rate estimates with labor, materials, overhead and profit breakdowns. The Pipedream integration exposes the public API as read-only pricing actions and a rate table update trigger, with no account or API key required.

# Example Use Cases

- Price a house cleaning, painting, handyman or landscaping job for a chosen state and metro before quoting a client.
- Compare one trade's rates across up to 10 states to build a multi-state rate sheet.
- Draft an English, Spanish or bilingual quote with Zelle, Venmo or Cash App payment instructions.
- Trigger a workflow when TarifaOficio USA publishes a new rate table snapshot.

# Getting Started

1. Connect the TarifaOficio USA app in Pipedream. The public API is keyless, so no API key, token or account is required.
2. Run **List Trades** and **List States** to see the 10 trade slugs and 50 state codes.
3. Run **Calculate Trade Price** for a full estimate or **Compare State Rates** for up to 10 states.
4. Run **Generate Bilingual Quote Draft** to turn an estimate into a client-ready quote. The response links to the web PDF builder for a bilingual quote, signed contract or invoice; the first PDF is free and the optional Pro plan is $19/mo or $149/yr at https://tarifa.listingrail.com/pro.
5. Deploy **New Rate Table Update** to react when the public catalog changes.

# Troubleshooting

- **400 invalid state or trade**: use **List States** and **List Trades** to find valid slugs, codes and add-on IDs.
- **No event from New Rate Table Update after the first run**: the rate table has not changed. The trigger emits only when the catalog fingerprint changes.
- **Connection issue**: the public API has no auth step. Confirm that https://tarifa.listingrail.com/health returns HTTP 200 from your execution environment, then retry.
- **Pricing scope**: estimates are advisory and based on public wage data, regional price parities and 2026 minimum wage floors; they are not legal or tax advice. The product is not endorsed by BLS or BEA.
