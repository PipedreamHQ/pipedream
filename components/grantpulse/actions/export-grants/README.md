# Overview

Export matching open US federal grants through the paid GrantPulse REST API (`/api/grants/export.json`). Returns full normalized grant objects, up to 5,000 rows per call, with keyword, category, eligibility and agency filters.

Requires a connected GrantPulse Solo or Team API key sent in the `X-API-Key` header. Free keyless actions are available separately with **Search Grants** and **Get Sample CSV**.

# Example Use Cases

- Load the full open federal grant catalog into BigQuery, Snowflake or Postgres on a schedule.
- Export all grants matching your organization's eligibility and keywords for offline analysis.
- Join grant awards with USAspending agency historical medians in an internal report.

# Getting Started

Subscribe at https://grants.listingrail.com/#pricing (Solo $79/mo or $790/yr, Team $149/mo or $1,490/yr), copy your API key from https://grants.listingrail.com/portal, and connect GrantPulse in Pipedream with that key. Choose optional filters and **Maximum Rows** between 1 and 5000 (default 100).

# Troubleshooting

- **401 Active subscriber token required**: reconnect the GrantPulse app with an active API key from https://grants.listingrail.com/portal.
- **API key is inactive or not a subscriber key**: the key was canceled or is not a paid key. Copy the current key from the portal.
- **Rows missing above the filter**: confirm you have fewer than 5,000 matching grants; the export returns the first 5,000 in close-date order.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
