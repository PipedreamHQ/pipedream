# Overview

List GrantPulse grant categories with slugs and current open-grant counts. Uses the keyless GrantPulse stats endpoint.

# Example Use Cases

- Find the exact category slug to pass to **Search Grants** or **Export Grants**.
- Report funding volume by category on a dashboard.
- Show grant category breakdowns in Slack or email digests.

# Getting Started

Run the action with no input. No API key or GrantPulse account is needed. The action returns an array of category objects with `category_slug`, `category_name` and `cnt`. For supported eligibility codes, run **Get Feed Stats** and read `eligibility_options`.

# Troubleshooting

- **Category counts look stale**: the stats cache refreshes with the daily Grants.gov ingestion; check the `last_ingest_at` field from **Get Feed Stats**.
- **HTTP errors or timeouts**: retry later.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
