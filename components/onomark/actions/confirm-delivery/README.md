# Overview

Confirm that you received the result of a charged call, by its `usage_id`. Free of charge and idempotent: confirming an already-confirmed delivery returns `already: true` and changes nothing.

The action returns the API's flat confirmation response — `usage_id`, `delivery_status` and `already` — with no wrapping envelope.

Confirming closes the delivery loop of the ONOMARK delivery protocol: unconfirmed results stay listed as pending for the account, and the stored result remains recoverable for 7 days either way.

# Example Use Cases

- Mark a result as received at the end of the workflow that consumed it.
- Reconcile pending deliveries in a scheduled cleanup workflow.

# Getting Started

Enter the **Usage ID** returned by the original call.

# Troubleshooting

- **404 `usage_not_found`** — no call with that `usage_id` exists in this account.
