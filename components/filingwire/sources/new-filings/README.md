# Overview

Poll the paid FilingWire Agency REST API and emit one Pipedream event for each public-record US business filing matching your filters, including new LLCs, corporations, business licenses and six-digit NAICS-tagged sales-tax permits across active state registries. The first run emits current matching filings (up to 50 events), and later runs emit only filings not seen before.

# Example Use Cases

- Send newly formed Texas restaurants or Florida LLCs to HubSpot, Salesforce, Clay or Google Sheets.
- Trigger outreach when a sales-tax permit is issued in a target state and NAICS industry.
- Feed a daily B2B lead pipeline with primary-source public filings and zero consumer PII.

# Getting Started

1. Subscribe to the FilingWire Agency plan at https://filings.listingrail.com/pricing and use the Agency API key (`fw_live_...`) issued for your subscription (contact support@listingrail.com from the email on your subscription if you need it).
2. Connect the FilingWire app in Pipedream with that API key.
3. Optionally choose **US State**, **NAICS Code**, **Filing Kind** and **Since Date** filters. Set **Filings Per Check** between 1 and 500 (default 100).
4. The timer runs every 15 minutes by default; duplicate filings are suppressed by filing identity.

# Troubleshooting

- **401 Missing or invalid API key**: reconnect the FilingWire app with a valid active Agency API key.
- **403 REST API access requires the Agency plan**: upgrade to the Agency plan at https://filings.listingrail.com/pricing.
- **No events on first run**: clear the state, NAICS, filing kind or since date filter, or run **Get Feed Stats** to confirm active state coverage.
- **HTTP errors or timeouts**: retry later and check https://filings.listingrail.com/health.
- FilingWire data is public-record B2B business filing data only, with no consumer PII, SSNs or guessed personal emails.
