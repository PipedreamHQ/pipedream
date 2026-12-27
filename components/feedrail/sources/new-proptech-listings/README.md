# Overview

Poll FeedRail's public PropTech sample endpoint and emit one Pipedream event for each new sale or rental listing row. Rows include portal source, kind, address, city, region, postal code, country, price, currency, beds, baths, area, property type, listed date and URL. The first run emits the current rows (up to 50 events), and later runs emit only rows not seen before.

# Example Use Cases

- Send new sale or rental listings for one city or portal to Slack or email.
- Append new listings to Google Sheets or a CRM as a lead list.
- Trigger a price or availability check when a new listing URL appears.

# Getting Started

Connect the FeedRail app, optionally enter a portal slug, ISO country code or city substring, and choose how many rows to check per poll (1 to 50, default 50). The timer runs every 15 minutes by default and can be changed in Pipedream. Duplicate rows are suppressed by the listing URL.

# Troubleshooting

- No events on first run: your filter matched no rows in the current sample. Clear or widen the filter and redeploy.
- The public sample endpoint returns at most 50 rows per call. For full market coverage, use a managed FeedRail PropTech plan.
- The source never emits fallback rows from another portal, city or country when a filter matches nothing.
