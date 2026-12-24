# Overview

Emit a new event for each MAP price-floor exception recorded by PriceSentry. The trigger polls the map exceptions API and emits each exception once using its observation ID for dedupe. On the first run it emits up to 50 recent exceptions.

# Example Use Cases

- Post MAP violations to a private channel for a brand protection or channel team.
- Create review tasks in a project tracker when a reseller advertises below the floor.
- Append every exception to a Google Sheet for periodic compliance review.

# Getting Started

Connect the PriceSentry app with your workspace API key and set **Limit** for the page size used to read new exceptions (default 100, max 500). After the first run, the trigger uses the last processed exception ID to page through every new MAP exception since the previous poll without skipping rows. The timer runs every 15 minutes by default and can be changed in Pipedream.

# Troubleshooting

- **No events**: no tracked item has advertised below its MAP floor, or the first run has no exceptions. Confirm the MAP floor on the tracked item in PriceSentry.
- **401 Unauthorized**: reconnect the PriceSentry app with a current workspace API key.
