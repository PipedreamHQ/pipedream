# Overview

Retrieve live DACH price monitoring, auto dealer inventory or real estate rows from FeedRail's public sample endpoint. Each request returns up to 50 rows with feed type, portal, SKU or EAN, category, title, current and previous EUR price, percentage change, merchant count, stock status, URL and capture time.

# Example Use Cases

- Pull German, Austrian or Swiss price monitor rows for a product category.
- Compare dealer inventory or DACH real estate rows before subscribing to a managed feed.
- Send price changes to a webhook, spreadsheet or warehouse for review.

# Getting Started

Connect the FeedRail app, optionally choose a feed type (`ecommerce_price_monitor`, `auto_dealer_inventory` or `real_estate_dach`) or enter a portal substring such as `idealo`, and choose the maximum number of rows (1 to 50, default 10). No API key is needed.

# Troubleshooting

- If `filter_fallback` is true, the API returned its unfiltered fallback because no rows matched your filter. The action removes those rows and returns an empty `rows` array with the flag set.
- Prices are in EUR. Check `captured_at` for the snapshot time before comparing rows.
