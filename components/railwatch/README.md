# Overview

RailWatch by Listingrail watches public search and catalog pages for structured changes and sends the changed fields as alerts. The 2GIS Places Alert SaaS anchor watches 2GIS business searches for new places and for changes to business name, category, status, location or URL. Give RailWatch a keyword and a 2GIS city (for example `dentist in kz/almaty` or `coffee @ ae/dubai`) or paste a 2GIS search link. Each check reads up to 12 places from public 2GIS results with no 2GIS login and compares `place_id`, business name, category, status, location and 2GIS URL against a 90-day baseline. Ratings, review counts and photos are not tracked.

This app connects over OAuth 2.0 with scopes `monitors:read monitors:write` against RailWatch's OAuth 2.1 server (PKCE `S256`) and its MCP endpoint at `https://alerts.change-monitor-alerts.com/mcp`. One RailWatch app covers every configured vertical, and the components default to `2gis-places-saas`.

# Example Use Cases

- Send new businesses in a 2GIS city to Slack, a CRM or Google Sheets as they appear.
- Watch a franchise territory for category or status changes on existing 2GIS listings.
- Poll RailWatch alerts into an internal lead dashboard or task queue.
- Let AI agents create, list and pause 2GIS monitors through Pipedream Connect and MCP.

# Getting Started

1. Connect the RailWatch app in Pipedream and approve the `monitors:read monitors:write` OAuth scopes at https://alerts.change-monitor-alerts.com/oauth/authorize.
2. Run **New Change Alert** to poll recent alerts (default vertical `2gis-places-saas`, deduplicated by `eventId`), or run **Create Monitor**, **Find Monitors** and **Pause Monitor** to manage watches.
3. For a 2GIS monitor, enter a query as `<keyword> in <domain/alias>` (for example `dentist in kz/almaty`) or paste a 2GIS search link. Supported 2GIS domains are ru, ae, kz, kg, uz, az, cz, cl and com.cy.

Plans: Free Trial $0/mo (3 watches, 6-hour email checks), Starter $9/mo ($86/yr, 10 watches, 15-minute checks, Email, Slack, Discord and Telegram), Pro $29/mo ($278/yr, 35 watches, 5-minute checks, removable branding and signed JSON webhooks), Agency $99/mo ($950/yr, 150 watches and API access). See https://alerts.change-monitor-alerts.com/pricing for details.

# Troubleshooting

- **401 or invalid token**: reconnect the RailWatch app and approve the `monitors:read monitors:write` scopes again.
- **No alerts from New Change Alert**: the trigger defaults to `2gis-places-saas`. Select another Monitor Type (or clear it) if your alert belongs to a different RailWatch vertical.
- **Invalid 2GIS query**: use `<keyword> in <domain/alias>` or a 2GIS search link with a supported domain.
- **Free tier limit reached**: the Free Trial plan allows 3 active watches with 6-hour checks. Upgrade in RailWatch to add watches or shorter intervals.
- **HTTP errors or timeouts**: retry later and check https://alerts.change-monitor-alerts.com/health.

# Documentation

- Product site: https://alerts.change-monitor-alerts.com/
- 2GIS Places Alert SaaS: https://alerts.change-monitor-alerts.com/monitors/2gis-places-saas/
- MCP and connector docs: https://alerts.change-monitor-alerts.com/mcp/connectors/
- OpenAPI specification: https://alerts.change-monitor-alerts.com/openapi.json
- OAuth 2.1 discovery: https://alerts.change-monitor-alerts.com/.well-known/oauth-authorization-server
- Privacy policy: https://alerts.change-monitor-alerts.com/privacy
- Terms of service: https://alerts.change-monitor-alerts.com/terms
