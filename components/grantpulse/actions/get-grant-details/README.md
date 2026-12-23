# Overview

Fetch one open US federal grant by GrantPulse numeric ID or Grants.gov opportunity number. Uses the keyless GrantPulse MCP `get_grant_details` tool and returns the full normalized grant record plus the agency's USAspending budget authority profile.

# Example Use Cases

- Enrich a Slack alert or CRM record with full grant details when a new grant is found.
- Look up deadline countdown, eligibility tags and award ceiling for a known opportunity number.
- Compare a grant's award ceiling against its agency's historical median before deciding to apply.

# Getting Started

Pass **Grant ID or Opportunity Number** such as `361169` or `USDA-NIFA-AFRI-011596`. No API key or GrantPulse account is needed. The action returns the grant object or fails with a readable error when no open grant matches.

# Troubleshooting

- **No open grant found**: confirm the ID or opportunity number from **Search Grants**. Closed or expired opportunities are not returned.
- **403 or timeout**: the public MCP endpoint is keyless; retry later and check https://grants.listingrail.com/health.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
