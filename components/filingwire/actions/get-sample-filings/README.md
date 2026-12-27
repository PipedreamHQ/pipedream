# Overview

Download up to 25 unredacted public-record filing rows from the free FilingWire sample CSV with no API key. Rows include the 18-column schema shared by every state registry: state, filing kind, entity ID and name, NAICS code and description, address, county, dates, registered agent and source agency.

# Example Use Cases

- Preview yesterday's newly formed US businesses before connecting an Agency API key.
- Send a filtered sample of Texas sales-tax permits or Florida LLCs to Google Sheets or Slack.
- Test a NAICS or county filter against real public-record rows with no card and no login.

# Getting Started

Run the action with optional **US State** (default `ALL`), **NAICS Code**, **Filing Kind** and **County** filters. No API key or FilingWire account is needed. The action parses the CSV and returns an array of filing objects, exporting a summary with the row count.

# Troubleshooting

- **Zero rows returned**: the selected filter matched no current rows, or the state registry has no synced rows yet. Clear the filters or choose `ALL`.
- **Rows end at 25**: the free sample endpoint is capped at 25 rows per request. Use **Search Filings** with an Agency API key for up to 500 rows per request.
- **HTTP errors or timeouts**: retry later and check https://filings.listingrail.com/health.
- FilingWire data is public-record B2B business filing data only, with no consumer PII, SSNs or guessed personal emails.
