# Overview

Poll the public FMCSA CarrierFeed preview endpoint and emit one Pipedream event for each new motor carrier record. Rows include USDOT number, legal name, DBA name, physical location, power units, trucks, drivers, fleet tier, Hazmat flag, cargo list, operation class, authority add date and masked contacts. The first run emits current matching carriers (up to 50 events), and later runs emit only USDOT numbers not seen before.

# Example Use Cases

- Alert an insurance agent or freight factoring sales team when a new carrier is authorized in their state.
- Add newly authorized carriers to a CRM, Google Sheet or dialer queue.
- Route for-hire carriers with Hazmat or specific cargo flags to a compliance or underwriting workflow.

# Getting Started

Connect the FMCSA CarrierFeed app and optionally choose a US State, Fleet Tier, Cargo Type or Authority Class. Choose how many preview rows to check per poll (1 to 60, default 60). The timer runs every 15 minutes by default. Duplicate carriers are suppressed by USDOT number, and no API key is needed.

# Troubleshooting

- **No events on first run**: your state, fleet tier, cargo or authority filter matched no rows in the current preview. Clear or widen the filter and redeploy.
- **Fewer events than expected**: the public preview returns at most 60 rows per call. A paid Starter or Pro plan adds webhooks and the full daily feed through the REST API.
- Phone, email and officer values are masked in preview records. A paid plan unlocks unmasked contacts.
- Values come from public FMCSA filings. Follow TCPA and CAN-SPAM rules for any outreach and verify safety decisions against official FMCSA sources.
