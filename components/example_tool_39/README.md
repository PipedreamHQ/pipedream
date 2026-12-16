# Overview

Example Tool 39 sends webhook events for small team workflows.

- Name: Example Tool 39
- Category: Productivity
- Website: https://example.com/

The Example Tool 39 app lets you send JSON events to the public webhook endpoint of a [Example Tool 39](https://example.com/) project. It is a minimal reference component for testing webhook integrations with Pipedream.

# Example Use Cases

- **Webhook smoke test**: Send a `ping` event to verify that a Example Tool 39 webhook endpoint is reachable from a Pipedream workflow.
- **Event relay**: Forward a short JSON payload from another workflow step to a Example Tool 39 project.

# Getting Started

1. Add the **Send Webhook Event** action to a workflow.
2. Leave the **Webhook URL** at the default https://example.com/ endpoint, or enter your own Example Tool 39 project webhook URL.
3. Set an **Event Type** (for example `ping`) and an optional **Message**.
4. Run the action and inspect the returned response.

# Troubleshooting

- If the request fails, verify that the webhook URL is publicly reachable over HTTPS and accepts JSON POST requests.
- Use your own Example Tool 39 project endpoint for real events.
