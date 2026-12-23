# Overview

Search public-record US business filings through the paid FilingWire Agency REST API, with up to 500 rows per request. Filter by state, six-digit NAICS code or prefix, filing kind (sales-tax permit, Secretary of State entity or business license) and filing date since. Requires a connected FilingWire Agency API key.

# Example Use Cases

- Pull today's Texas sales-tax permits for restaurants (NAICS `722511`) into Clay, HubSpot or Google Sheets.
- Send new LLCs and corporations from selected states to a Slack channel for an insurance or POS sales team.
- Build a daily enrichment workflow that filters filings by NAICS code and since date.

# Getting Started

1. Subscribe to the FilingWire Agency plan at https://filings.listingrail.com/pricing and use the Agency API key (`fw_live_...`) issued for your subscription (contact support@listingrail.com from the email on your subscription if you need it).
2. Connect the FilingWire app in Pipedream with that API key.
3. Choose optional **US State**, **NAICS Code**, **Filing Kind**, **Since Date** and **Maximum Rows** (1 to 500, default 50).
4. Run the action; it returns an array of filing objects and exports a summary with the row count.

# Troubleshooting

- **401 Missing or invalid API key**: reconnect the FilingWire app with a valid active Agency API key.
- **403 REST API access requires the Agency plan**: Starter and Pro plans do not include REST API access. Use **Get Sample Filings** for free rows or upgrade to Agency.
- **Zero rows returned**: clear the state, NAICS, filing kind or since date filter, or run **Get Feed Stats** to confirm active state coverage.
- **HTTP errors or timeouts**: retry later and check https://filings.listingrail.com/health.
- FilingWire data is public-record B2B business filing data only, with no consumer PII, SSNs or guessed personal emails.
