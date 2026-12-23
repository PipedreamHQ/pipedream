# Overview

Poll the keyless GrantPulse REST API and emit one event for each newly seen open US federal grant, ordered newest open date first. The first run emits the most recent 50 matching grants so you can build and test the workflow right away; later runs emit only grant IDs not seen before.

Each event is the full normalized grant object: grant ID, opportunity number, title, agency, category, eligibility tags, award ceiling and floor, estimated funding, USAspending agency historical median, open and close dates, days until close, CFDA numbers and official Grants.gov URL.

# Example Use Cases

- Alert a grant-writing team in Slack or email when new federal grants match their mission.
- Add new grants to Google Sheets, Airtable, Notion or a CRM automatically.
- Trigger an AI agent to summarize and score new grant opportunities.
- Track grants open to 501(c)(3) nonprofits or SBIR small businesses.

# Getting Started

Add the **New Grant** trigger and optionally set **Search Term**, **Category**, **Eligibility**, **Agency Slug** and **Minimum Award Ceiling (USD)**. No API key or GrantPulse account is needed. The timer runs every 15 minutes by default and duplicate grant IDs are suppressed.

# Troubleshooting

- **No events on first run**: clear the filters or run **Search Grants** with the same filters to confirm matching grants exist.
- **An expected new grant did not appear**: each poll scans up to 1,000 newest matching grants; widen or clear the filters if a very broad feed misses older entries.
- **A grant's deadline changed**: the event carries the grant snapshot from the poll; check the official Grants.gov URL for the current deadline.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
