# Overview

List the connected RailWatch account's monitors and filter them by monitor type, watch ID, monitor name or query. The action calls the read-only `list_my_monitors` MCP tool on `https://alerts.change-monitor-alerts.com/mcp` and returns normalized monitor records with `watchId`, `name`, `vertical`, `query`, `channel`, `intervalMinutes`, `active`, `alertsSent` and `createdAt`.

# Example Use Cases

- Look up monitor IDs before pausing or auditing a 2GIS watch.
- Build an internal dashboard of active monitors by vertical.
- Check whether a monitor for a city already exists before creating another one.

# Getting Started

Connect the RailWatch app and run the action. Leave the filters blank to list every monitor, or set Monitor Type, Monitor, Monitor Name Contains or Query Contains to narrow the results.

# Troubleshooting

- **Empty result**: clear the name and query filters, or check that the selected Monitor Type matches your monitor (the 2GIS anchor uses `2gis-places-saas`).
- **401 or invalid token**: reconnect the RailWatch app and approve the `monitors:read monitors:write` scopes.
