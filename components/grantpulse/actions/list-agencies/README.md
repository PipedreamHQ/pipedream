# Overview

List active US federal agencies that currently have open grants, with agency slug, grant count, top-tier agency code and USAspending historical award median. Uses the keyless GrantPulse stats endpoint.

# Example Use Cases

- Find the exact agency slug to use in **Search Grants** or **Export Grants**.
- Build an agency coverage report or dashboard.
- Pick a target agency before setting up a grant alert workflow.

# Getting Started

Run the action with no input. No API key or GrantPulse account is needed. The action returns an array of agency objects and exports a summary with the active agency count.

# Troubleshooting

- **Agency list is empty**: the stats endpoint lists active agencies only; retry after the daily ingestion cycle or check https://grants.listingrail.com/health.
- **HTTP errors or timeouts**: retry later.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
