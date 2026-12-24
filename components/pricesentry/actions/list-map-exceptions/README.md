# Overview

List recent MAP price-floor exceptions from the connected PriceSentry workspace. Each exception includes the advertised price, percentage of the floor, tracked SKU and item label, observed timestamp and source URL. MAP exceptions are read-only flags for human review.

# Example Use Cases

- Append new MAP exceptions to a Google Sheet for a brand or reseller review queue.
- Send a Slack digest of MAP exceptions to a channel each morning.
- Create one task per exception in a project tracker for the channel team.

# Getting Started

Connect the PriceSentry app with your workspace API key, then run this action. Set **Limit** to control how many recent exceptions are returned (1 to 500, default 100).

# Troubleshooting

- **Empty result**: no observation has advertised below its tracked MAP floor. Confirm the item has a MAP floor set in PriceSentry.
- **401 Unauthorized**: reconnect the PriceSentry app with a current workspace API key.
