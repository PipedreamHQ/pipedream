# Overview

Retrieve live coverage statistics from the public FMCSA CarrierFeed stats endpoint. The response includes total carriers, new authorities in the last 24 hours and 7 days, states covered, latest authority add date, fleet tier breakdown, top states, full state counts, last ingest details and current subscription plans.

# Example Use Cases

- Show the current count of newly authorized motor carriers in a dashboard or weekly report.
- Trigger an alert when the latest authority date is older than expected or recent 24-hour counts drop.
- Read the state breakdown to decide which state pages or lead lists to refresh next.

# Getting Started

Connect the FMCSA CarrierFeed app and run the action. It takes no inputs and returns the full stats object. No API key is needed.

# Troubleshooting

- The stats reflect the last successful ingest. Compare `last_successful_ingest_at` and `last_ingest.status` to confirm the feed is current.
- If the request fails, check https://fmcsa.listingrail.com/health and retry.
- Counts cover newly authorized carriers in the FMCSA CarrierFeed database, not every active motor carrier registered with FMCSA.
