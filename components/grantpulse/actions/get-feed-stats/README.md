# Overview

Get live GrantPulse coverage stats from the keyless stats endpoint: open federal grants, grants closing within 30 days, active agencies, category counts, total listed award ceiling, last ingest time, supported eligibility codes and subscription plans.

# Example Use Cases

- Show feed freshness and coverage in an internal dashboard or Slack alert.
- Confirm the last sync time before running a grant alert campaign.
- Read current GrantPulse plan prices for a billing or reporting workflow.

# Getting Started

Run the action with no input. No API key or GrantPulse account is needed. The action returns the full stats object and exports a summary with open grant count, closing-soon count, active agencies and last sync time.

# Troubleshooting

- **Last ingest time is old**: check https://grants.listingrail.com/health and retry later.
- **HTTP errors or timeouts**: retry later. The public stats endpoint also powers https://grants.listingrail.com/api/stats.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
