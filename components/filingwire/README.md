# Overview

FilingWire publishes a daily feed of US new-business registrations, business licenses and six-digit NAICS-tagged sales-tax permits normalized from official state open-data registries. On 2026-12-23 the feed covered 18 configured state registries with 17 active, 18,292 total synced filings and 4,620 filings from the last 7 days, delivered daily at 7:00 AM ET.

This Pipedream app connects to FilingWire's free keyless health check and sample CSV, and to the paid Agency REST API. **Get Feed Stats**, **Get Sample Filings** and the **New Sample Filings** trigger need no API key. **Search Filings** and the **New Filings** trigger use a connected FilingWire Agency API key to return up to 500 rows per request with state, NAICS, filing kind and since date filters.

# Example Use Cases

- Route newly formed US LLCs, corporations and NAICS-tagged sales-tax permits to Slack, Google Sheets, HubSpot or Clay.
- Filter Texas restaurant sales-tax permits (NAICS `722511`) or Florida LLCs by state, NAICS and filing kind.
- Download the free 25-row sample CSV with no API key to preview the 18-column schema before connecting.
- Show live feed coverage, active state registries and the latest sync time in an internal dashboard.

# Getting Started

1. Run the free keyless actions: **Get Feed Stats** and **Get Sample Filings**. No API key or FilingWire account is needed.
2. Add the **New Sample Filings** trigger to poll the free sample CSV every 15 minutes and emit up to 25 rows per poll.
3. For the paid feed, subscribe to the FilingWire Agency plan at https://filings.listingrail.com/pricing, use the Agency API key (`fw_live_...`) issued for your subscription (contact support@listingrail.com from the email on your subscription if you need it), connect the FilingWire app in Pipedream with that key, then use **Search Filings** or the **New Filings** trigger.
4. Plans at https://filings.listingrail.com/pricing: Starter $99/mo or $990/yr (1 state CSV), Pro $149/mo or $1,490/yr (all configured states, CSV and 5 webhooks) and Agency $249/mo or $2,490/yr (REST API and 25 webhooks). All plans are month-to-month with 1-click Stripe Portal cancel and zero export credits.

# Troubleshooting

- **401 Missing or invalid API key**: reconnect the FilingWire app with a valid active Agency API key.
- **403 REST API access requires the Agency plan**: the REST API is included on the Agency plan. Use **Get Sample Filings** or **New Sample Filings** for free rows.
- **No rows or trigger events**: the selected state, NAICS, filing kind, since date or county filter matched no current rows. Clear the filters or run **Get Feed Stats** to confirm coverage.
- **Free sample limited to 25 rows**: the sample endpoint returns at most 25 rows per request. Use **Search Filings** or **New Filings** with an Agency key for up to 500 rows per request.
- **HTTP errors or timeouts**: retry later and check https://filings.listingrail.com/health.
- Records are public-record B2B business filings only: no consumer PII, SSNs, residential credit records or guessed personal emails. FilingWire is an independent open-data normalization service and is not affiliated with any US Secretary of State, State Comptroller, Salesgenie, Data Axle or LeadsPlease.

# Documentation

- Product site: https://filings.listingrail.com
- API docs: https://filings.listingrail.com/docs
- OpenAPI document: https://filings.listingrail.com/openapi.json
- Pricing: https://filings.listingrail.com/pricing
- States and registry coverage: https://filings.listingrail.com/states
- Terms of service: https://filings.listingrail.com/terms
- Privacy policy: https://filings.listingrail.com/privacy
