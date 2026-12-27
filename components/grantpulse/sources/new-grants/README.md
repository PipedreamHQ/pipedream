# Overview

Poll the keyless GrantPulse REST API and emit one event for each newly seen open US federal grant, ordered newest open date first.

The first poll emits up to 50 distinct grants. For large result sets, setup continues across polls. The trigger treats all grants it finds during this initial scan as existing matches, including grants added to pages it has yet to check. Once the scan finishes, it sends an event for each newly seen grant ID.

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
- **An expected new grant did not appear**: each poll checks up to 1,000 matches and resumes where the previous poll stopped. A grant added to an earlier page may appear on the next pass. Narrow the search by **Agency Slug** or **Category** to reduce the wait.
- **A grant's deadline changed**: the event carries the grant snapshot from the poll; check the official Grants.gov URL for the current deadline.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
