# Overview

Pause an active RailWatch monitor by watch ID. The action calls the `pause_my_monitor` MCP tool on `https://alerts.change-monitor-alerts.com/mcp` with `active: false`, so the monitor stops sending alerts until you resume it in RailWatch.

# Example Use Cases

- Stop alerts for a campaign or territory that has closed.
- Pause a monitor after a workflow detects a duplicate or invalid query.
- Let an AI agent pause a monitor through Pipedream Connect and MCP.

# Getting Started

Connect the RailWatch app, select a monitor from the Monitor dropdown (populated by `list_my_monitors`), and run the action. Use **Find Monitors** first if you need to confirm the watch ID.

# Troubleshooting

- **Monitor not found**: refresh the Monitor dropdown and confirm the watch belongs to the connected RailWatch account.
- **401 or invalid token**: reconnect the RailWatch app and approve the `monitors:read monitors:write` scopes.
