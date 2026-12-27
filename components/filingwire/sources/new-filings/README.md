# Overview

Poll the paid FilingWire Agency REST API for new LLCs, corporations, business licenses and six-digit NAICS-tagged sales-tax permits. The first successful poll emits up to 50 recent matches and records the rest of the results as already seen. An empty poll also completes setup. Later polls emit all new filings found, with no 50-event cap.

# Example Use Cases

- Send newly formed Texas restaurants or Florida LLCs to HubSpot, Salesforce, Clay or Google Sheets.
- Trigger outreach when a sales-tax permit is issued in a target state and NAICS industry.
- Feed a daily B2B lead pipeline with primary-source public filings and zero consumer PII.

# Getting Started

1. Subscribe to the FilingWire Agency plan at https://filings.listingrail.com/pricing and use the Agency API key (`fw_live_...`) issued for your subscription (contact support@listingrail.com from the email on your subscription if you need it).
2. Connect the FilingWire app in Pipedream with that API key.
3. Optionally choose **US State**, **NAICS Code**, **Filing Kind** and **Since Date** filters. Set **Initial Request Size** between 1 and 500 (default 100). This also limits the first set of events.
4. The timer runs every 15 minutes by default; duplicate filings are suppressed by filing identity.

# How the trigger catches up

FilingWire returns the newest matches first. If the first request fills up, the trigger checks up to 500 matches. When that window may still hide recent filings, it checks each listed state separately. If you selected one state and all filing kinds, it checks each kind separately instead. These extra requests include the previous poll's latest filing date and the day before it, and respect your **Since Date**. A failed request leaves the previous poll intact for retry.

The API has no way to request the next page. Older filings can be missed if more than 500 matches fall in a single group or if late records fall outside the extra date range and the newest 500. For busy feeds, narrow your filters or poll more often.

# Troubleshooting

- **401 Missing or invalid API key**: reconnect the FilingWire app with a valid active Agency API key.
- **403 REST API access requires the Agency plan**: upgrade to the Agency plan at https://filings.listingrail.com/pricing.
- **No events on first run**: clear the state, NAICS, filing kind or since date filter, or run **Get Feed Stats** to confirm active state coverage.
- **HTTP errors or timeouts**: retry later and check https://filings.listingrail.com/health.
- FilingWire data is public-record B2B business filing data only, with no consumer PII, SSNs or guessed personal emails.
