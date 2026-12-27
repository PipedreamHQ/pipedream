# Overview

Poll FeedRail's public FMCSA freight sample endpoint and emit one Pipedream event for each new motor carrier row. Rows include USDOT number, legal name, DBA name, physical location, phone, email, company officer, power units, drivers, fleet tier, operation class, cargo list, authority date and new-authority flag. The first run emits the current rows (up to 50 events), and later runs emit only USDOT numbers not seen before.

# Example Use Cases

- Alert an insurance agent or factoring sales team when a new carrier appears in their state.
- Add newly authorized carriers to a CRM, Google Sheet or dialer queue.
- Route for-hire carriers with cargo details to a freight broker workflow.

# Getting Started

Connect the FeedRail app, optionally enter a two-letter US state code and choose an optional `insurance` or `factoring` segment. Choose how many rows to check per poll (1 to 50, default 50). The timer runs every 15 minutes by default. Duplicate carriers are suppressed by USDOT number.

# Troubleshooting

- No events on first run: your state or segment filter matched no rows in the current sample. Clear or widen the filter and redeploy.
- The public sample endpoint returns at most 50 rows per call. For the full daily carrier feed, use a managed FeedRail Freight plan.
- Phone, email and officer values are public FMCSA filing data. Follow TCPA and CAN-SPAM rules for any outreach.
