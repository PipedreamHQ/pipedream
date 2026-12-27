# Overview

Poll the free keyless FilingWire sample CSV and emit up to 25 public-record US business filing rows per poll, filtered by state, NAICS code, filing kind or county. No API key or FilingWire account is needed. Rows use the same 18-column schema as the paid daily feed.

# Example Use Cases

- Test a new-business lead workflow end to end before connecting an Agency API key.
- Monitor a free filtered sample of Texas sales-tax permits or Florida LLCs in Google Sheets or Slack.
- Generate preview events for a Pipedream workflow that will later use the New Filings trigger.

# Getting Started

Run the trigger with optional **US State** (default `ALL`), **NAICS Code**, **Filing Kind** and **County** filters. No API key or FilingWire account is needed. The timer runs every 15 minutes by default and Pipedream deduplicates events using the source dataset, state, filing kind and entity ID.

# Troubleshooting

- **No events**: the selected filter matched no current rows, or the state registry has no synced rows yet. Clear the filters or choose `ALL`.
- **Sample size limited to 25 rows**: the free sample endpoint returns at most 25 rows per poll. Connect the FilingWire app with an Agency API key and use **New Filings** for up to 500 rows per request. A busy poll can make several requests and emit more than 500 filings.
- **HTTP errors or timeouts**: retry later and check https://filings.listingrail.com/health.
- FilingWire data is public-record B2B business filing data only, with no consumer PII, SSNs or guessed personal emails.
