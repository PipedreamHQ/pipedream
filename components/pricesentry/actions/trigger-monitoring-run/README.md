# Overview

Run a monitoring pass immediately for every active tracked item in the connected PriceSentry workspace. The run is read-only toward merchant stores: PriceSentry checks the public competitor URLs and stores observations, and never edits store prices or stock. Use **New Price or Stock Change** or **New MAP Exception** to react to the resulting observations.

# Example Use Cases

- Run checks before a pricing review instead of waiting for the scheduled pass.
- Recheck a watchlist after adding a new tracked item.
- Combine with **List Price Observations** in one workflow to inspect the run output.

# Getting Started

Connect the PriceSentry app with your workspace API key, then run this action. No input is required.

# Troubleshooting

- **Slow run or timeout**: the run checks every active item in the workspace. For large catalogs, schedule the action and read observations in a following step.
- **Failed items in the result**: a competitor page that could not be read is counted as failed and is not stored as a price change or sold-out state. Check **Get Health Summary** for the failing domains.
- **401 Unauthorized**: reconnect the PriceSentry app with a current workspace API key.
