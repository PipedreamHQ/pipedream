# Overview

Reachium is a LinkedIn outreach platform that runs connection and messaging campaigns, tracks replies in a shared inbox, and records booked meetings. With the Reachium API on Pipedream you can react to new replies, accepted connections and booked meetings in real time, look up campaigns, leads and conversations, and update a lead's status, notes and tags from any workflow.

# Getting Started

1. Sign in to Reachium and open **Settings → Developer → API keys**.
2. Create an API key. Keys start with `rmcp_` and are shown only once, so copy the key when it is created.
3. Choose the scopes while creating the key (see below), then paste the key into Pipedream when you connect your Reachium account.

## Scopes

Every Reachium key has the `read` scope. `write` and `launch` are optional and are chosen while creating the key.

| Component | Scope needed |
| --- | --- |
| List Campaigns, Get Campaign, List Campaign Leads, Find Lead, List Conversations | `read` |
| Update Lead | `write` |
| New Reply Received (Instant), New Meeting Booked (Instant), New Connection Accepted (Instant) | `write`, on a key created by a workspace Admin |

The sources create a webhook endpoint in your Reachium workspace when they are deployed and delete it when they are removed. Managing webhook endpoints is limited to workspace Admins, so the key must have the `write` scope and belong to an Admin of the workspace. No component needs the `launch` scope, and no component sends LinkedIn messages or starts campaigns.

# Example Use Cases

- **Reply alerts**: Post a message to Slack with the lead's name and reply text whenever a lead answers a campaign.
- **CRM sync**: Create or update a deal in your CRM when a meeting is booked, then tag the lead in Reachium.
- **Lead hygiene**: When a contact unsubscribes in another tool, find the lead in Reachium by email and add the `do_not_contact` tag, which ends the lead's campaign sequences. Changing the lead's status alone does not stop outreach.

# Troubleshooting

- **401 `unauthorized`**: The API key is missing, mistyped or revoked. Create a new key in **Settings → Developer → API keys**.
- **403 `insufficient_scope`**: The key does not have the scope the component needs. Sources and Update Lead need `write`.
- **403 `admin_required`**: A source could not register its webhook endpoint because the key belongs to a workspace Member. Use a key created by a workspace Admin.
- **402 `billing_blocked`**: The workspace's subscription is not active, so Reachium refuses changes. Reading data still works.
- **A source stopped emitting events**: Reachium disables a webhook endpoint automatically after 10 consecutive deliveries have failed for good (each delivery is attempted up to 7 times before it counts). Re-enable it in **Settings → Developer → Webhooks**, or disable and re-enable the source in Pipedream to register a new endpoint. Events raised while an endpoint is disabled are not replayed.
