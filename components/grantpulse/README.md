# Overview

GrantPulse publishes open US federal grant opportunities from Grants.gov, refreshed daily and paired with historical agency award medians from USAspending.gov. On 2026-12-23 the live feed covered 307 open grants, 18 closing within 30 days and 36 active agencies, with 111 agency reference profiles.

This Pipedream app connects to GrantPulse's free keyless REST API and to the paid subscriber REST API. **Search Grants**, **Get Grant Details**, **Get Closing Soon Grants**, **List Agencies**, **List Categories**, **Get Feed Stats**, **Get Sample CSV**, **New Grant** and **New Closing Soon Grant** need no API key. **Export Grants** uses a connected GrantPulse Solo or Team API key (`X-API-Key`) to return up to 5,000 normalized grant rows per call.

GrantPulse data uses the Grants.gov API but is not endorsed or certified by the U.S. Department of Health and Human Services. GrantPulse is an independent service and is not affiliated with Grants.gov or USAspending.gov.

# Example Use Cases

- Send newly listed federal grants matching a nonprofit, university or SBIR profile to Slack, email, Google Sheets or a CRM.
- Watch grants entering a 30-day closing window and open a task or alert for each deadline.
- Pull a filtered CSV or JSON export of open grants with award ceiling, eligibility tags and USAspending agency medians into a data warehouse or spreadsheet.
- Give AI agents read-only grant search and grant detail tools through Pipedream MCP and Connect.
- Track agency grant counts, categories and closing-soon totals on an internal dashboard.

# Getting Started

1. Run any keyless action (**Search Grants**, **Get Closing Soon Grants**, **Get Grant Details**, **Get Sample CSV**, **List Agencies**, **List Categories** or **Get Feed Stats**) with no account or API key.
2. Add the **New Grant** or **New Closing Soon Grant** trigger to poll every 15 minutes and emit each matching grant ID once.
3. For the paid export action, subscribe to GrantPulse Solo ($79/mo or $790/yr) or Team ($149/mo or $1,490/yr) at https://grants.listingrail.com/#pricing, copy the API key from https://grants.listingrail.com/portal, connect the GrantPulse app in Pipedream with that key, then use **Export Grants**.

Free public tier limits: `/api/grants` accepts `limit` up to 200 rows per call; `/api/grants/export.csv` and `/api/grants/export.json` return up to 25 sample rows without a subscriber key; MCP tools return up to 10 rows per call.

# Troubleshooting

- **401 Active subscriber token required**: only **Export Grants** uses authentication. Reconnect the GrantPulse app with an active API key from https://grants.listingrail.com/portal.
- **API key is inactive or not a subscriber key**: the key was canceled or is not a Solo or Team subscriber key. Copy the current key from https://grants.listingrail.com/portal.
- **No rows or trigger events**: the filters matched no open grants. Clear the keyword or agency filter and run **Get Feed Stats** to confirm live coverage.
- **Free sample limited to 25 rows**: the keyless CSV and JSON exports cap at 25 rows. Use **Export Grants** with a subscriber key for up to 5,000 rows per call.
- **HTTP errors or timeouts**: retry later and check https://grants.listingrail.com/health.

# Documentation

- Product site: https://grants.listingrail.com
- API docs: https://grants.listingrail.com/federal-grant-alerts-api
- OpenAPI document: https://grants.listingrail.com/openapi.json
- Pricing and plans: https://grants.listingrail.com/#pricing
- Subscriber portal: https://grants.listingrail.com/portal
- Terms of service: https://grants.listingrail.com/terms
- Privacy policy: https://grants.listingrail.com/privacy
