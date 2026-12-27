# Overview

Create a Listingrail daily data feed monitor and emit one Pipedream event for each new, price-changed or removed listing the monitor posts to the connected webhook. Listingrail checks the selected portal at 06:20 UTC.

# Example Use Cases

- Alert a team channel when a watched market gets new listings or price drops.
- Append each price change to a warehouse table or Google Sheet.
- Trigger follow-up enrichment or outreach when a listing is removed.

# Getting Started

Connect the Listingrail app, choose a portal source from **List Sources**, enter a location, and optionally set filters. Deploying the trigger creates a monitor with the Pipedream endpoint as its webhook. Get a free key with 250 credits and one monitor at https://listingrail.com/#key.

# Troubleshooting

- 403: the account monitor limit is reached. Delete another monitor or upgrade the plan.
- 400: check the source location format in **List Sources**.
- The first 06:20 UTC check stores a baseline and sends no diff; changes arrive after the next check. Use **Generate Test Event** to preview the event shape.
- Deleting the trigger deletes the monitor it created.
