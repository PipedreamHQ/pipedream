# Overview

Read FeedRail's live coverage metrics from its public metrics endpoint: PropTech listing count and portal count, FMCSA carrier count and new-authority count, active DACH feed count, uptime SLA, expected custom proof time and the last update timestamp.

# Example Use Cases

- Show current FeedRail dataset sizes in a dashboard or status page.
- Check coverage before running a sample action or trigger.
- Monitor the `updated_at` timestamp in a workflow.

# Getting Started

Connect the FeedRail app and run the action. It takes no inputs and sends a GET request to https://getfeedrail.com/api/metrics.

# Troubleshooting

If the request fails with HTTP 5xx, retry later. The endpoint is public and needs no key.
