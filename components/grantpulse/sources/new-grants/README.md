# Overview

Poll the keyless GrantPulse REST API and emit one event for each newly seen open US federal grant, ordered newest open date first.

The first poll emits up to 50 distinct grants. Setup can span multiple polls. The trigger remembers the initial matches separately from its cache of 2,000 recent IDs. For large searches it also reads the last page during setup so it can recognize grants added beyond that page on the next pass.

GrantPulse uses offsets into a changing list. A date or title edit can move a grant across pages. The trigger remembers the first page and uses earlier update times to identify existing matches. If those grants account for the initial count, it can identify the remaining grants as arrivals. A later update alone could also be an edit.

The API provides no snapshot. Equal timestamps, edits and replacements in unread pages can leave several grants competing for the same place in the initial list. The trigger saves up to 1,000 such uncertain grants through the first full scan after setup. It can miss a grant withdrawn before the uncertainty clears or send an older grant when it reappears.

After setup, the trigger keeps new grants it finds while revisiting earlier pages. It may deliver a saved grant at the end of the scan, even if the grant has since left the results. A grant that leaves before the trigger reads it can be missed.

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
- **An expected new grant did not appear**: each poll requests up to five pages of 200 grants. Pages overlap to check for changes. If grants move or disappear, the trigger may revisit earlier pages. A grant added to an earlier page may appear on the next pass. Narrow the search by **Agency Slug** or **Category** to reduce the wait.
- **A grant's deadline changed**: the event carries the grant snapshot from the poll; check the official Grants.gov URL for the current deadline.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
