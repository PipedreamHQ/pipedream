# Overview

Get live FilingWire coverage stats from the public keyless health endpoint: service status, version, configured and active state registries, total synced filings, filings from the last 7 days and the latest successful sync timestamp.

# Example Use Cases

- Show feed freshness and state coverage in an internal dashboard or Slack alert.
- Confirm the latest sync time before running an outreach campaign.
- Check how many active state registries returned rows today before choosing feed filters.

# Getting Started

Run the action with no input. No API key or FilingWire account is needed. The action returns the full health object and exports a summary with total filings, active state registries and the 7-day count.

# Troubleshooting

- **Zero active states**: the registry sync may be running or delayed. Check the `latest_sync_at` field and retry after the daily 7 AM ET sync.
- **HTTP errors or timeouts**: retry later and check https://filings.listingrail.com/health.
- FilingWire data comes from public-record US state business filings. FilingWire is not affiliated with any Secretary of State or State Comptroller.
