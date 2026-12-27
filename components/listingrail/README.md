# Overview

Listingrail Managed Data Feeds reads live sale and rental property listings from 22 portals in 13 countries and delivers normalized daily diffs of new, removed and price-changed listings in one 23-column facts-only schema. The API supports webhook, JSON, CSV, S3 and Snowflake delivery, and strips private-seller contact details so every row is GDPR-clean.

A free API key includes 250 listings per month and one daily monitor. Self-serve plans are Starter $49/mo (25,000 listings and 3 monitors), Growth $149/mo (90,000 listings and 10 monitors) and Feed $499/mo (250,000 listings and 25 monitors whose daily checks cost no credits). Managed custom feeds start at $1,500/mo.

# Example Use Cases

- Send a Slack or email alert when a watched market gets new listings or a price drop.
- Append each daily new, removed and price-changed listing to Google Sheets or a warehouse table.
- Enrich a CRM with normalized property rows from Zillow, Rightmove, Idealista and 19 other portals.
- Feed a property search or valuation product with one search schema across the US, UK, Europe and the UAE.

# Getting Started

1. Create a free API key at https://listingrail.com/#key. The key works immediately with 250 listing credits and one daily monitor.
2. Connect the Listingrail app in Pipedream with that API key. The connection uses `Authorization: Bearer <key>` against `https://listingrail.com`.
3. Run **List Sources** to see the 24 portal sources, their countries, accepted kinds and filters.
4. Run **Get Feed Sample** to download a free 25-row sample for any of 12 portals before spending credits.
5. Use **Search Listings** for on-demand rows. For changes from the daily 06:20 UTC check, choose one trigger.
   - For webhook delivery, deploy **New Listing Changes (Instant)** directly. It creates its own monitor on activation and needs one available slot.
   - For polling, use **New Monitor Changes** with an existing monitor ID. Find the ID with **List Monitors**. If you don't have a monitor yet, run **Create Monitor** once and use the returned `id`.

# Troubleshooting

- **401 Unauthorized**: the API key is missing or invalid. Create or rotate a key at https://listingrail.com/#key.
- **402 Credits exhausted**: the free plan resets 250 credits every 30 days. Upgrade at https://listingrail.com/pricing/ or buy a one-time pack.
- **403 Monitor limit**: delete an existing monitor with **Delete Monitor** or upgrade the plan. Free keys hold 1 monitor, Starter 3, Growth 10 and Feed 25.
- **502 Portal read failed**: the source portal could not be read and nothing was charged. Retry the search later.
- **Empty search**: empty searches cost 0 credits. Check the location format from **List Sources** and try a broader place name.

# Documentation

- API docs: https://listingrail.com/docs/
- Managed feed guide: https://listingrail.com/feeds.md
- OpenAPI: https://listingrail.com/openapi.json
