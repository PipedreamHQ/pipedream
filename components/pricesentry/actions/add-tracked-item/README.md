# Overview

Add a public product URL to the connected PriceSentry workspace so it is checked for competitor price, stock-out and MAP changes. The action can run the first check immediately and returns the created item plus the initial observation when a check runs.

# Example Use Cases

- Add a product to monitor when it is created in a PIM or store admin.
- Start tracking a new SKU from a form submission and alert a Slack channel when its price changes.
- Seed a watchlist from a catalog import with one action call per SKU.

# Getting Started

Connect the PriceSentry app with your workspace API key, then provide:

- **SKU**: your merchant SKU, for example `GRIND-PRO-BLK`.
- **Product URL**: a public http or https product page, for example `https://shop.example.com/products/espresso-grinder`.
- Optional fields: label, expected currency (defaults to `USD`), MAP floor, and whether to run the first check now (defaults to `true`).

# Troubleshooting

- **403 sku_limit_reached**: the workspace has reached its plan's tracked item limit.
- **400 invalid_url**: the URL is not a public http or https address. Private and loopback addresses are rejected.
- **400 invalid_map_floor**: the MAP floor must be a non-negative number, for example `185.00`.
