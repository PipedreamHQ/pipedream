# Overview

[PriceSentry by Listingrail](https://pricesentry.listingrail.com) is a read-only competitor price, stock-out and MAP monitoring service for ecommerce catalogs. It checks public product URLs on a schedule and stores price, currency, stock state and MAP exceptions with timestamps. It never edits merchant prices or inventory, and a failed fetch is recorded as a fetch error rather than a price change or sold-out state.

This app connects to the PriceSentry REST API with a workspace API key. It exposes actions to list and add tracked items, read observations and MAP exceptions, inspect monitoring health and trigger a check run, plus polling triggers for new price or stock changes and new MAP exceptions.

# Example Use Cases

- Send a Slack or email alert when a competitor drops a price or goes out of stock.
- Append MAP price-floor exceptions to a Google Sheet for a brand or reseller review queue.
- Notify a catalog team when a tracked competitor URL fails so they can repair it.
- Run an on-demand check before a pricing meeting and post the health summary to a dashboard.

# Getting Started

1. Open the PriceSentry workspace at https://pricesentry.listingrail.com/app#api-key and copy the workspace API key. Rotating the key revokes the old one immediately.
2. Connect the PriceSentry app in Pipedream by pasting the API key. Requests send `Authorization: Bearer <key>` to `https://pricesentry.listingrail.com`.
3. Run **List Tracked Items** to confirm the connection and find item IDs, or **Add Tracked Item** to start tracking a public product URL.
4. Add **New Price or Stock Change** or **New MAP Exception** as a trigger, or schedule one of the read actions.

Polling triggers store the last processed observation ID and request newer rows with the API `after_id` cursor on each run, so a busy workspace is checked in ascending pages instead of dropping rows that arrive between polls.

# Troubleshooting

- **401 Unauthorized**: the API key is missing, revoked or invalid. Copy the current key from the workspace API key section and reconnect the app.
- **400 missing_fields or invalid_url**: **Add Tracked Item** needs both a SKU and a public http or https product URL. Private and loopback addresses are rejected.
- **403 sku_limit_reached**: the workspace has reached its plan's tracked item limit. Remove unused tracked items or move to a plan with a higher limit.
- **Empty trigger run**: no new matching observation or MAP exception was recorded since the previous poll. PriceSentry checks active items four times per day by default, and **Trigger Monitoring Run** starts a check immediately.
- **Failing URL**: a failing competitor URL is reported in **Get Health Summary** and is never converted into a price change or sold-out alert. Check the failing domain group after repairing the URL.

# Documentation

- MCP and REST setup: https://pricesentry.listingrail.com/mcp
- OpenAPI reference: https://pricesentry.listingrail.com/openapi.json
- Terms of service: https://pricesentry.listingrail.com/terms
- Privacy policy: https://pricesentry.listingrail.com/privacy
