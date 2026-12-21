# Overview

FormD Radar publishes a daily B2B feed of newly funded US operating startups parsed from official SEC EDGAR Form D XML filings. Pooled investment funds, hedge funds, PE/VC vehicles, SPVs and real estate filings are stripped automatically so workflows see operating companies only. On 2026-12-21 the feed covered 3,934 parsed Form D filings, 745 operating startups and 3,189 stripped funds, with $9,745,118,565 in total amount sold and filings dated through 2026-12-18.

This Pipedream app connects to FormD Radar's public preview, sample CSV, stats and paid REST API endpoints. Free actions and the **New Funding Raises** trigger need no API key. The **Search Filings** action and **New Filings** trigger use a connected FormD Radar API key to return unmasked executive rosters, inferred domains and full filing details.

# Example Use Cases

- Route newly funded US operating startups to Slack, Google Sheets, HubSpot or a Clay export as soon as a Form D filing appears.
- Filter raises by industry, state and minimum amount sold, then send $1M+ technology raises to a sales team.
- Download the free unredacted sample CSV to preview the 15-column CRM-ready schema before connecting an API key.
- Show live feed coverage, industry counts, state counts and plan prices in an internal dashboard.
- Enrich a spreadsheet or CRM with unmasked executives, inferred company domains and direct SEC filing links through **Search Filings**.

# Getting Started

1. Run the free keyless actions: **Get Free Preview**, **Get Sample CSV**, **Get Feed Stats** and **List Plans**. No API key or FormD Radar account is needed.
2. Add the **New Funding Raises** trigger to poll the free preview every 15 minutes. It dedupes by accession number and emits up to 50 events on first run.
3. For the paid feed, create a FormD Radar API key at https://formd.listingrail.com/portal, connect the FormD Radar app in Pipedream with that key, then use **Search Filings** or the **New Filings** trigger.
4. Paid plans at https://formd.listingrail.com/#pricing are Scout at $79/mo or $790/yr (250 raises/mo), Pro at $199/mo or $1,990/yr (unlimited raises and API) and OEM / Scale at $499/mo or $4,990/yr (redistribution and bulk exports). Annual prepaid includes two months free.

# Troubleshooting

- **No preview rows or trigger events**: the selected industry, state, minimum amount or keyword matched no current raises. Clear the filters or run **Get Feed Stats** to confirm coverage.
- **Contacts are masked in preview**: the free preview masks executive names and domains. **Get Sample CSV** returns up to 25 unredacted sample rows; the full unmasked feed requires a paid plan and API key.
- **401 from Search Filings or New Filings**: reconnect the FormD Radar app with a valid active API key from https://formd.listingrail.com/portal. Keys are sent in the `X-API-Key` header over HTTPS.
- **Preview rows are capped at 60**: the public preview endpoint returns at most 60 rows per call. Use **Search Filings** with a paid key for up to 500 rows per request and offset pagination.
- **HTTP errors or timeouts**: retry later and check https://formd.listingrail.com/health or https://formd.listingrail.com/api/stats.

# Documentation

- Product site: https://formd.listingrail.com
- API docs: https://formd.listingrail.com/docs
- OpenAPI document: https://formd.listingrail.com/openapi.json
- MCP server: https://formd.listingrail.com/mcp/
- Terms of service: https://formd.listingrail.com/terms
- Privacy policy: https://formd.listingrail.com/privacy
