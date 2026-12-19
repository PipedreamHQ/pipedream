# Overview

Retrieve live PropTech rental and sale listing rows from FeedRail's public sample endpoint. Each request returns up to 50 rows in the same schema as FeedRail's managed PropTech feed: portal source, kind, address, city, region, postal code, country, price, currency, price period, beds, baths, area, area unit, property type, listed date and URL.

# Example Use Cases

- Pull current sale or rental rows for one portal such as `zillow` or `rightmove`.
- Check listing prices and property types for a city or country before buying a managed feed.
- Seed a spreadsheet, CRM or database with real FeedRail field names and example rows.

# Getting Started

Connect the FeedRail app, optionally enter a portal slug, ISO country code or city substring (for example `zillow`, `GB` or `Austin`), and choose the maximum number of rows (1 to 50, default 10). No API key is needed.

# Troubleshooting

- If `filter_fallback` is true, the API returned its unfiltered fallback because no rows matched your filter. The action removes those rows and returns an empty `rows` array with the flag set.
- If a request fails with HTTP 5xx, retry later and check https://getfeedrail.com/api/metrics.
