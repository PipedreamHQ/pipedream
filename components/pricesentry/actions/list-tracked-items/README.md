# Overview

Return every tracked competitor product in the connected PriceSentry workspace, including the SKU, label, source URL, last good price, stock state, MAP floor and health status. Use the returned `id` values with **List Price Observations** or the trigger filters.

# Example Use Cases

- Build a catalog snapshot in Google Sheets or Airtable from the workspace watchlist.
- Find tracked items that are currently failing or paused so a catalog team can repair them.
- Look up tracked item IDs before filtering **List Price Observations**.

# Getting Started

Connect the PriceSentry app with your workspace API key, then run this action. No input is required.

# Troubleshooting

- **401 Unauthorized**: reconnect the PriceSentry app with a current workspace API key.
- **Empty result**: the workspace has no tracked items yet. Add one with **Add Tracked Item**.
