# Overview

Emit a new event for each PriceSentry observation where a competitor price or stock state changed. The trigger polls the observations API, filters to rows with a price change or stock change flag, and emits each observation once using its observation ID for dedupe. On the first run it emits up to 50 recent matching observations.

# Example Use Cases

- Send a Slack message when a competitor lowers a price or goes out of stock.
- Update a Google Sheet row when a tracked SKU changes price.
- Start a human review workflow when a price change crosses a threshold.

# Getting Started

Connect the PriceSentry app with your workspace API key. Optionally pick one **Tracked Item** and set **Limit** for the page size used to read new observations (default 100, max 500). After the first run, the trigger uses the last processed observation ID to page through every new observation since the previous poll without skipping rows. The timer runs every 15 minutes by default and can be changed in Pipedream.

# Troubleshooting

- **No events on first run**: none of the recent observations in the selected scope has a price or stock change. Add a tracked item and run **Trigger Monitoring Run**, or widen the scope by clearing **Tracked Item**.
- **Events only arrive after a scheduled check**: PriceSentry checks active items four times per day by default. Run **Trigger Monitoring Run** for an immediate pass.
- **401 Unauthorized**: reconnect the PriceSentry app with a current workspace API key.
