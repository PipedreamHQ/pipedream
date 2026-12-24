# Overview

List recent competitor price and stock observations from the connected PriceSentry workspace, newest first. Filter to one tracked item with **Tracked Item**, or leave it blank to read observations across the workspace. Each row includes the advertised price, currency, stock state, fetch status, price and stock change flags and the source URL.

# Example Use Cases

- Export recent price history rows into a warehouse or Google Sheet.
- Recheck the observations for one SKU after **Trigger Monitoring Run**.
- Build a custom alert digest over a specific tracked item.

# Getting Started

Connect the PriceSentry app with your workspace API key. Pick a **Tracked Item** if you want one product, and set **Limit** from 1 to 500 (default 100).

# Troubleshooting

- **Empty result**: the item has no observations yet. Run **Trigger Monitoring Run** or wait for the next scheduled check.
- **401 Unauthorized**: reconnect the PriceSentry app with a current workspace API key.
