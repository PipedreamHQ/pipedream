# Overview

Create a RailWatch change monitor over OAuth 2.0. The action calls the `create_free_monitor` MCP tool on `https://alerts.change-monitor-alerts.com/mcp` and defaults to `2gis-places-saas`, which watches a 2GIS business search for new places and changes to business name, category, status, location or URL.

# Example Use Cases

- Start a 2GIS monitor for a new franchise territory from a form or CRM record.
- Create monitors in bulk for a list of cities and business categories.
- Let an AI agent start a monitor through Pipedream Connect and MCP.

# Getting Started

Connect the RailWatch app, choose a Monitor Type (default `2gis-places-saas`), enter a 2GIS business search such as `dentist in kz/almaty` or `coffee @ ae/dubai`, or paste a 2GIS search link such as `https://2gis.ae/dubai/search/pharmacy`. Supported 2GIS domains are ru, ae, kz, kg, uz, az, cz, cl and com.cy. Optionally set a monitor name.

# Troubleshooting

- **Invalid query**: use `<keyword> in <domain/alias>` or a 2GIS search link with a supported domain.
- **Free tier limit reached**: the Free Trial plan allows 3 active watches with checks every 6 hours. Upgrade in RailWatch to add more watches or shorter intervals.
- **401 or invalid token**: reconnect the RailWatch app and approve the `monitors:read monitors:write` scopes.
