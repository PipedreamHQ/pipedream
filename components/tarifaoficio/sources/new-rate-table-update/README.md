# Overview

Poll the TarifaOficio USA public catalog and emit one event when the rate table changes: a new `data_updated` value or any change to the supported trades, states or base rates. Each event carries the updated trade and state summary so later workflow steps can react without making an extra lookup.

# Example Use Cases

- Notify a Slack channel or email list when US home-service rate tables are updated.
- Sync the new trade and state catalog into Google Sheets or a database.
- Recalculate saved client quotes after a rate table release.
- Refresh a pricing benchmark dashboard when the minimum wage floors or labor multipliers change.

# Getting Started

Connect the TarifaOficio USA app. No account or API key is required. The trigger polls the public catalog once per day by default; adjust the timer in the trigger settings if you need a different schedule. The first run emits the current snapshot, and later runs emit only when the fingerprint changes.

# Troubleshooting

- **No event after the first run**: the catalog is unchanged. A new event emits when `data_updated` or any trade or state pricing input changes.
- **Duplicate suppression**: events use the catalog fingerprint as the dedupe ID, so the same snapshot is never emitted twice.
- The public API is keyless and free. If a poll fails, confirm that `https://tarifa.listingrail.com/health` answers HTTP 200 from your execution environment and retry.
