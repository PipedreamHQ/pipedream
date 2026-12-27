# Overview

Poll the paid FilingWire Agency REST API for new LLCs, corporations, business licenses and six-digit NAICS-tagged sales-tax permits. The first successful poll emits up to 50 recent matches. An empty poll also completes setup. Later polls can emit more than 500 filings across multiple requests. Busy feeds may take several polls to check, and some filings can be inaccessible.

# Example Use Cases

- Send newly formed Texas restaurants or Florida LLCs to HubSpot, Salesforce, Clay or Google Sheets.
- Trigger outreach when a sales-tax permit is issued in a target state and NAICS industry.
- Feed a daily B2B lead pipeline with primary-source public filings and zero consumer PII.

# Getting Started

1. Subscribe to the FilingWire Agency plan at https://filings.listingrail.com/pricing and use the Agency API key (`fw_live_...`) issued for your subscription (contact support@listingrail.com from the email on your subscription if you need it).
2. Connect the FilingWire app in Pipedream with that API key.
3. To follow Texas food service permits, set **US State** to `TX`, **NAICS Code** to `722` and **Filing Kind** to `sales_tax_permit`. The defaults `ALL` and `all` include all states and kinds. **Since Date** is inclusive, e.g. `2026-12-01`.
4. Set **Initial Request Size** from 1 to 500 (default 100). A value of 10 limits the first preview to 10 filings. A value of 100 limits it to 50. Later polls have no preview cap.
5. The timer runs every 15 minutes by default. Event IDs are hashes of the registry identifier (`source_id`) and entity identifier (`entity_id`). A date correction alone does not create a new filing.

# How the trigger catches up

FilingWire returns the newest matches first. When the initial request fills up, the trigger checks up to 500 rows. If recent filings may still be hidden, it checks each configured state when **US State** is `ALL`. If one state returns 500 rows and **Filing Kind** is `all`, it checks each kind in that state. For a full state and kind, it also checks narrower numeric NAICS prefixes up to six digits. Each query respects your filters.

A poll makes at most 20 requests for all states, five for one state, or two for one state and one kind. The trigger saves unfinished checks for later polls. It continues checking the main feed while it works through them. With a single state and kind, it can start a resumed poll at 500 rows to leave room for a prefix check. A failed request or emission leaves the previous checkpoint intact for retry.

During setup the trigger remembers filings outside the preview so they do not spill into later polls. If setup takes multiple polls, rows first found by a deferred check on or before the initial feed date count as history. This can suppress same-day arrivals visible only through those checks.

The main feed keeps your full date range. Extra checks normally include the latest filing date from the start of the previous completed pass and the day before it, subject to **Since Date**. An initial nonempty preview uses its own latest date. Older backfills outside that overlap and the main 500 can be missed.

FilingWire offers no next page. If a single state and kind returns 500 rows, the trigger warns in the logs and keeps the previous date boundary for another pass. A full six-digit code can still hide older matches. Narrower prefix checks also cannot isolate missing or shorter codes. Complete delivery is not guaranteed. Narrow your filters or poll more often on busy feeds.

# Troubleshooting

- **401 Missing or invalid API key**: reconnect the FilingWire app with a valid active Agency API key.
- **403 REST API access requires the Agency plan**: upgrade to the Agency plan at https://filings.listingrail.com/pricing.
- **No events on first run**: clear the state, NAICS, filing kind or since date filter, or run **Get Feed Stats** to confirm active state coverage.
- **HTTP errors or timeouts**: retry later and check https://filings.listingrail.com/health.
- FilingWire data is public-record B2B business filing data only, with no consumer PII, SSNs or guessed personal emails.
