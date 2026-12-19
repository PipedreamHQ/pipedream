# Overview

Poll FeedRail's public DACH sample endpoint and emit one Pipedream event for each new price monitor, dealer inventory or real estate row. Rows include feed type, portal, SKU or EAN, category, title, current and previous EUR price, percentage change, merchant count, stock status, URL and capture time. The first run emits the current rows (up to 50 events), and later runs emit only portal SKU combinations not seen before.

# Example Use Cases

- Watch DACH price drops and send rows to Slack, a database or a repricing workflow.
- Track dealer inventory or real estate rows for one portal such as `autoscout24`.
- Feed German, Austrian or Swiss price samples into a comparison sheet.

# Getting Started

Connect the FeedRail app, optionally choose a feed type (`ecommerce_price_monitor`, `auto_dealer_inventory` or `real_estate_dach`) or enter a portal substring, and choose how many rows to check per poll (1 to 50, default 50). The timer runs every 15 minutes by default. Duplicates are suppressed by portal and SKU or EAN.

# Troubleshooting

- No events on first run: your feed type or portal filter matched no rows in the current sample. Clear or widen the filter and redeploy.
- The public sample endpoint returns at most 50 rows per call. For full DACH coverage, use a managed FeedRail DACH plan.
- Prices are in EUR and `captured_at` shows the snapshot time.
