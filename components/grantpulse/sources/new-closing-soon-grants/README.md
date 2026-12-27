# Overview

Poll the keyless GrantPulse REST API and emit one event for each newly seen open US federal grant whose application deadline is within the chosen closing window, ordered by soonest close date.

The first poll emits up to 50 distinct grants. Setup can span multiple polls. The trigger remembers the initial matches separately from its cache of 2,000 recent IDs. For large searches it also reads the last page during setup so it can recognize grants added beyond that page on the next pass.

GrantPulse returns pages from a changing list. During setup, the trigger uses grant IDs to recognize pages it has already read. If a grant appears in a part of the list the trigger has never read, there is no snapshot to tell whether it was there at the start. The trigger may treat it as an existing match. Grants changing rank or leaving while others enter can also make the initial list ambiguous.

After setup, the trigger keeps new grants it finds while revisiting earlier pages. It may deliver a saved grant at the end of the scan, even if the grant has since left the results. A grant that leaves before the trigger reads it can be missed.

Each event is the full normalized grant object, including days until close, closing-soon flag, eligibility tags, award ceiling, USAspending agency median and official Grants.gov URL.

# Example Use Cases

- Send a daily list of federal grants closing in the next 30 days to Slack or email.
- Create deadline tasks in Asana, Linear, ClickUp or Notion for grants entering their final window.
- Alert grant consultants when a grant for their client eligibility type is about to close.

# Getting Started

Add the **New Closing Soon Grant** trigger and set **Closing Within Days** between 1 and 365 (default 30), plus optional **Search Term**, **Category**, **Eligibility** and **Agency Slug** filters. No API key or GrantPulse account is needed. The timer runs every 15 minutes by default and duplicate grant IDs are suppressed.

# Troubleshooting

- **No events on first run**: widen **Closing Within Days** or clear the filters. Run **Get Closing Soon Grants** with the same settings to confirm matching grants exist.
- **An expected closing grant did not appear**: each poll requests up to five pages of 200 grants. Pages overlap to check for changes. If grants move or disappear, the trigger may revisit earlier pages. A grant added to an earlier page may appear on the next pass. Narrow the search by **Closing Within Days** or **Category** to reduce the wait.
- **Deadline may change**: federal agencies can extend deadlines; confirm on the official Grants.gov URL in the event.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
