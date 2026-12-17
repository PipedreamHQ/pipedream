# Overview

[Bulko](https://bulko.io) is a cold email platform with an SMTP relay and an email verifier. Its REST API lets you launch campaigns, import subscriber lists, read campaign statistics and replies, check your suppression list, verify email addresses one by one or in bulk, and inspect SMTP relay logins and credit balances.

With this app on Pipedream you can connect those operations to the rest of your stack, for example to clean a list before importing it, or to route positive replies to a CRM or chat channel.

# Example Use Cases

- **Verify sign-ups before they enter a list**: When a form submission arrives, run **Verify Email Address**, and only call **Import Subscribers** for addresses with the `valid` status.
- **Route positive replies**: Use the **New Reply** source with the `positive` status and send each reply to Slack or your CRM.
- **Report campaign results**: On a schedule, call **Get Campaign Stats** and write sent, opened, clicked, reply and bounce counts to a spreadsheet.
- **Respect opt-outs in other tools**: Before adding a contact to another system, call **Check Suppression** to see whether the address unsubscribed, bounced or complained.

# Getting Started

## Create an API key

1. Sign in to your [Bulko](https://bulko.io) account.
2. Open the API keys section of the dashboard and create a new key.
3. Copy the key, which starts with `bulko_live_`. It is shown only once.
4. In Pipedream, connect your Bulko account and paste the key as the **API Key**.

The app calls `https://bulko.io/api/v1` with the header `Authorization: Bearer <API key>`. The full API description is available as an [OpenAPI document](https://bulko.io/api/v1/openapi.yaml).

# Troubleshooting

## Launching campaigns

**Launch Campaign** sends real email and uses email credits. It does nothing unless **Confirm Permission to Email** is turned on. All sending is subject to the [Bulko Acceptable Use Policy](https://bulko.io/en/acceptable-use/).

## Rate limits

The API accepts up to 60 requests per minute for each key. If you see a `429` error, add a delay between steps or reduce how often a workflow runs.
