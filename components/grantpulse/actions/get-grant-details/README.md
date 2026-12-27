# Overview

Look up a US federal grant by GrantPulse ID or Grants.gov opportunity number. The result includes the grant synopsis and the agency’s USAspending profile when available.

# Example Use Cases

- Enrich a Slack alert or CRM record with full grant details when a new grant is found.
- Look up deadline countdown, eligibility tags and award ceiling for a known opportunity number.
- Compare a grant's award ceiling against its agency's historical median before deciding to apply.

# Getting Started

Pass **Grant ID or Opportunity Number** such as `361169` or `USDA-NIFA-AFRI-011596`. No API key or GrantPulse account is needed. Use the `id` or `opp_number` from **Search Grants**.

# Troubleshooting

- **No open grant found**: confirm the ID or opportunity number from **Search Grants**. A successful lookup can include an expired grant. Check the deadline before applying.
- **403 or timeout**: the public MCP endpoint is keyless; retry later and check https://grants.listingrail.com/health.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
