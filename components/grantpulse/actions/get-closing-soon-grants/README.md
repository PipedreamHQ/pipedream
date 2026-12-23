# Overview

List open US federal grants whose application deadline falls within the next N days, ordered by soonest close date. Uses the keyless GrantPulse REST API and returns the same normalized grant fields as **Search Grants**, including days until close and closing-soon flag.

# Example Use Cases

- Build a daily digest of federal grants closing in the next 30 days.
- Filter closing-soon deadlines for 501(c)(3) nonprofits or state and local governments.
- Open a deadline task in Asana, Linear, ClickUp or Notion for every grant entering the window.

# Getting Started

Choose **Closing Within Days** between 1 and 365 (default 30), an optional eligibility filter and **Maximum Rows** between 1 and 200 (default 50). No API key or GrantPulse account is needed.

# Troubleshooting

- **No grants returned**: widen the closing window or clear the eligibility filter. Run **Get Feed Stats** to confirm how many grants are closing within 30 days.
- **Deadline dates may change**: federal agencies can update or extend deadlines. Always confirm on the official Grants.gov URL returned with each grant.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
