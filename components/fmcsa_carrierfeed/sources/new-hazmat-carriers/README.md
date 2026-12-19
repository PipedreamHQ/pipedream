# Overview

Poll the public FMCSA CarrierFeed preview endpoint for carriers with the Hazmat cargo flag and emit one Pipedream event for each new carrier. Rows include USDOT number, legal name, DBA name, physical location, power units, trucks, drivers, fleet tier, Hazmat flag, cargo list, operation class, authority add date and masked contacts. The first run emits current matching carriers (up to 50 events), and later runs emit only USDOT numbers not seen before.

# Example Use Cases

- Alert a Hazmat compliance or insurance underwriting team when a newly authorized carrier adds Hazmat cargo.
- Add new Hazmat carriers to a Google Sheet or CRM for quoting and vetting.
- Filter Hazmat carriers to one state before routing them to a regional sales queue.

# Getting Started

Connect the FMCSA CarrierFeed app, optionally choose a US State, and set Maximum Rows Per Check between 1 and 60 (default 60). The source requests `Hazmat` cargo from the public preview endpoint, verifies the Hazmat flag client-side, runs every 15 minutes by default, and suppresses duplicates by USDOT number. No API key is needed.

# Troubleshooting

- **No events on first run**: no Hazmat carriers are in the current preview for the chosen state. Clear the state filter or run **Search New Authorities** with cargo `Hazmat` to check current rows.
- **Fewer events than expected**: the public preview returns at most 60 rows per call. A paid Starter or Pro plan adds webhooks and the full daily feed through the REST API.
- Phone, email and officer values are masked in preview records. A paid plan unlocks unmasked contacts.
- Values come from public FMCSA filings. Follow TCPA and CAN-SPAM rules for any outreach and verify safety decisions against official FMCSA sources.
