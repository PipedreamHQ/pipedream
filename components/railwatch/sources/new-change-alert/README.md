# Overview

Poll RailWatch for new change alerts and emit each alert once. The trigger calls the `get_recent_alerts` MCP tool on `https://alerts.change-monitor-alerts.com/mcp`, filters by the selected Monitor Type (default `2gis-places-saas`), and deduplicates events by `eventId` and detection time.

Each event includes `eventId`, `watchId`, `watchName`, `vertical`, `changeType`, `title`, `summary`, `url` and `detectedAt`. For 2GIS Places Alert SaaS, `new_listing` and `details_changed` alerts cover `place_id`, `business_name`, `category`, `status`, `location` and the 2GIS listing URL.

# Example Use Cases

- Send each new 2GIS business in a watched city to Slack, a CRM or Google Sheets.
- Route `details_changed` alerts for a franchise territory to an operations queue.
- Archive every RailWatch alert in a warehouse or dashboard.

# Getting Started

1. Connect the RailWatch app and approve the `monitors:read monitors:write` OAuth scopes.
2. Add the **New Change Alert** trigger, select a monitor if you want to limit the trigger to one watch, keep Monitor Type on `2gis-places-saas` or choose another configured vertical, and set the maximum number of recent alerts to fetch (1 to 25).
3. Deploy the trigger. The default polling interval is 15 minutes.

# Troubleshooting

- **401 or invalid token**: reconnect the RailWatch app and approve the OAuth scopes again.
- **No events after the first run**: the default `2gis-places-saas` filter hides alerts from other verticals. Select the matching vertical or clear the filter.
- **First run emits older alerts**: the first poll emits recent alerts up to the configured limit, then later polls emit only new events.
