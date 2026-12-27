# Overview

Poll the stored daily diff of an existing Listingrail data feed monitor and emit one Pipedream event for each new, price-changed or removed listing. The first run emits the latest check result, capped at 50 events.

# Example Use Cases

- Watch an existing Listingrail monitor without creating a new monitor slot.
- Feed price changes and removed listings into a dashboard or alert workflow.
- Test a daily feed workflow with the latest stored diff.

# Getting Started

Connect the Listingrail app, pick a monitor ID with **List Monitors**, and deploy the trigger. The default timer runs every 6 hours, which matches the daily 06:20 UTC monitor checks. Reading the stored diff spends no search credits; the monitor's own checks follow the account plan.

# Troubleshooting

A 404 means the monitor ID does not exist in the connected account. If no event is emitted, the monitor's `checked_at` timestamp has not changed since the last poll. A monitor that has never been checked returns a note instead of changes.
