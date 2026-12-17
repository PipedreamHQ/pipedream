# Overview

The Example Tool app lets you send JSON events to the public webhook endpoint of an [Example Tool](https://example.com) project. It is a minimal reference component for testing webhook integrations with Pipedream.

# Example Use Cases

- **Webhook smoke test**: Send a `ping` event to verify that an Example Tool webhook endpoint is reachable from a Pipedream workflow.
- **Event relay**: Forward a short JSON payload from another workflow step to an Example Tool project.

# Getting Started

1. Add the **Send Webhook Event** action to a workflow.
2. Leave the **Webhook URL** at the default demo endpoint, or enter your own Example Tool project webhook URL.
3. Set an **Event Type** (for example `ping`) and an optional **Message**.
4. Run the action and inspect the returned response.

# Troubleshooting

- If the request fails, verify that the webhook URL is publicly reachable over HTTPS and accepts JSON POST requests.
- The default `https://example.com/api/webhook` endpoint is a placeholder for documentation examples; use your own Example Tool project endpoint for real events.
