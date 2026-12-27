# Overview

FeedRail provides managed B2B data feeds for PropTech listings, US FMCSA motor carriers and DACH price data. This Pipedream app connects to FeedRail's public keyless API so workflows can fetch live sample rows (up to 50 per request) and poll for new rows without an API key.

The public sample endpoints show the same fields as FeedRail's paid managed feeds. Paid plans deliver full daily or hourly feeds through API, webhook, S3, CSV or warehouse sync. Live coverage on 2026-12-19: 93,938 PropTech listings across 15 portals, 7,406 US FMCSA carriers, 14 active DACH feeds and a 99.5% broken-parser SLA.

# Example Use Cases

- Watch new US FMCSA motor carrier rows in one state and send each carrier to Slack, a CRM or a Google Sheet. Use **New Freight Carriers** with a state filter such as `TX`.
- Track new PropTech sale or rental listings for one portal, country or city. Use **Get PropTech Sample** or **New PropTech Listings** with a filter such as `zillow`, `GB` or `Austin`.
- Route DACH price monitor, dealer inventory or real estate rows to a webhook, database or alert. Use **Get DACH Feed Sample** or **New DACH Feed Rows**.
- Show FeedRail coverage and plan prices inside an internal dashboard with **Get Metrics** and **List Plans**.

# Getting Started

1. Connect the FeedRail app in Pipedream. No API key, token or FeedRail account is needed for the public sample endpoints.
2. Run **Get PropTech Sample**, **Get Freight Sample** or **Get DACH Feed Sample** with optional filters. Each call returns up to 50 rows and sets `filter_fallback` when a filter matches nothing.
3. Add **New PropTech Listings**, **New Freight Carriers** or **New DACH Feed Rows** as a trigger. Each source polls every 15 minutes by default, emits each unique row once, and emits the current rows on first run (up to 50 events).
4. For full daily or hourly feeds, read the plans at https://getfeedrail.com/api/plans or start a managed plan at https://getfeedrail.com/#pricing. PropTech starts at $990/mo, Freight starts at $750/mo and DACH starts at EUR 990/mo. Annual prepay costs 10 monthly payments.

# Troubleshooting

- **A filtered action returns no rows**: the sample endpoint had no rows matching that portal, state or feed type. Check the filter or run **Get Metrics** to see live coverage. The action sets `filter_fallback: true` and returns an empty `rows` array instead of returning unfiltered rows.
- **Fewer rows than expected**: public sample requests return at most 50 rows per call. Paid FeedRail plans deliver the full dataset.
- **A trigger emits no events on first run**: the filter excluded every row in the current sample. Clear or widen the filter and redeploy.
- **HTTP 5xx or timeout**: retry later. https://getfeedrail.com/api/metrics shows live totals and the uptime SLA.
- **Pricing or custom feed questions**: see https://getfeedrail.com/compare or the contact address on https://getfeedrail.com/terms.

# Documentation

- Product site: https://getfeedrail.com
- API reference: https://getfeedrail.com/docs
- OpenAPI document: https://getfeedrail.com/openapi.json
- Terms of service: https://getfeedrail.com/terms
- Privacy policy: https://getfeedrail.com/privacy
