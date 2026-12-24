# Overview

Remove a tracked product from the connected PriceSentry workspace. The item stops being checked, its alerts stop, and the used tracked item slot is freed. This action cannot be undone.

# Example Use Cases

- Clean up the watchlist when a product is discontinued.
- Free a tracked item slot before adding a new product.
- Remove a URL that was added by mistake.

# Getting Started

Connect the PriceSentry app with your workspace API key, then pick the **Tracked Item** to remove. Use **List Tracked Items** if you need to confirm the item ID first.

# Troubleshooting

- **404 not_found**: the tracked item ID does not exist in this workspace. Refresh the **Tracked Item** dropdown.
- **401 Unauthorized**: reconnect the PriceSentry app with a current workspace API key.
