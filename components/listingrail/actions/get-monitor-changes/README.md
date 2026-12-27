# Overview

Get the latest stored check result for one Listingrail data feed monitor: new, removed and price-changed listings, counts, check timestamps and a `search_complete` flag.

# Example Use Cases

- Read a monitor's latest diff without spending search credits.
- Build a daily report of new listings and price changes for a market.
- Inspect the `checked_at` timestamp to confirm the 06:20 UTC check ran.

# Getting Started

Connect the Listingrail app, find a monitor ID with **List Monitors**, and run this action. Reading the stored diff does not spend credits; the monitor's own checks follow the account plan.

# Troubleshooting

A 404 means the monitor ID does not exist in the connected account. A note saying the monitor has not been checked yet means the first daily check has not run.
