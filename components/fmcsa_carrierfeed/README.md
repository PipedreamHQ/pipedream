# Overview

FMCSA CarrierFeed publishes a daily feed of newly authorized US DOT / FMCSA motor carriers from the official FMCSA Company Census dataset (US DOT Socrata `az4n-8mr2`). This Pipedream app connects to FMCSA CarrierFeed's public keyless endpoints so workflows can search the newest motor carrier authorities, look up a carrier by USDOT number, download the public sample CSV, read live coverage stats and list plan prices without an API key. On 2026-12-19 the feed covered 8,229 newly authorized carriers across all 50 US states plus DC and refreshes every 12 hours.

# Example Use Cases

- Route newly authorized motor carriers in one state, fleet tier or cargo class to Slack, Google Sheets, HubSpot or a dialer queue.
- Watch for new Hazmat carriers with the **New Hazmat Carriers** trigger.
- Enrich a USDOT number from a form or spreadsheet with legal name, address, fleet size, cargo flags and masked contacts.
- Download the public sample CSV with phone, email, officer and street columns for a state target list.
- Show feed coverage and plan prices in an internal dashboard with **Get Feed Stats** and **List Plans**.

# Getting Started

1. Connect FMCSA CarrierFeed in Pipedream. No API key, token or FMCSA CarrierFeed account is needed for the public endpoints used by this app.
2. Run an action: **Search New Authorities** (filter by state, fleet tier, cargo, authority class, add date and keyword), **Lookup Carrier by USDOT**, **Get Sample CSV**, **Get Feed Stats** or **List Plans**.
3. Add a trigger: **New Authorized Carriers** or **New Hazmat Carriers**. Both poll every 15 minutes by default, dedupe events by USDOT number and emit current matching carriers on first run (up to 50 events).
4. Paid plans at https://fmcsa.listingrail.com/#pricing unlock the full daily feed: Starter is $149/mo or $1,490/yr and Pro API & Webhooks is $299/mo or $2,990/yr. Paid plans add unmasked phone, email, officer and street address, unlimited CSV/JSON/NDJSON exports, the REST API at `/api/v1/carriers` and signed CRM webhooks.

# Troubleshooting

- **No rows or events**: the filter matched no carriers in the current public preview. Clear or widen the state, cargo or authority filter, or run **Get Feed Stats** to confirm coverage.
- **Contacts are masked**: the preview endpoint masks phone, email and officer fields. **Get Sample CSV** returns up to 25 public sample rows with those fields filled in. The full daily feed with unmasked contacts requires a Starter or Pro plan.
- **Get Sample CSV returns fewer rows than requested**: the selected state had fewer recent carriers than the requested limit. Nationwide fallback rows from the upstream sample endpoint are removed so every returned row belongs to the chosen state.
- **Lookup returns not found**: verify the USDOT number at https://fmcsa.listingrail.com/usdot-lookup. Only carriers in the newly authorized feed are present.
- **HTTP errors or timeouts**: retry later and check https://fmcsa.listingrail.com/health or https://fmcsa.listingrail.com/api/stats.
- Carrier records come from public FMCSA filings. FMCSA CarrierFeed is not affiliated with FMCSA; verify safety or contract decisions against official FMCSA sources and follow TCPA and CAN-SPAM rules for outreach.

# Documentation

- Product site: https://fmcsa.listingrail.com
- API and component docs: https://fmcsa.listingrail.com/docs
- OpenAPI document: https://fmcsa.listingrail.com/openapi.json
- MCP server: https://fmcsa.listingrail.com/mcp
- Terms of service: https://fmcsa.listingrail.com/terms
- Privacy policy: https://fmcsa.listingrail.com/privacy
