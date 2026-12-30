# Overview

ONOMARK answers trademark and business-data questions through one API key:

- **Trademark search across nine registers** — the US and EU live registers, plus ONOMARK databases for Canada (1,472,782 records), Singapore (886,531), Brazil (868,800 processes), Chile (335,274), Colombia (49,316), Peru (41,600) and Ecuador (164,947, full gazette history since 2016). Every register answers with a verdict, matches, a risk explanation and its own coverage label — never a raw database dump.
- **Trademark logo checks** for the US and the EU, delivered asynchronously with a full automatic refund if a check cannot be completed.
- **UK company lookups**, **Peru sanctions checks** against the five official debarment lists, and **Colombian public tender** search.
- **EU VAT, IBAN and email validation**, separately or as one SME combined check.
- A **delivery protocol**: every charged call returns a `usage_id`; its complete result can be recovered free of charge for 7 days and its delivery confirmed.

Calls are charged in credits against your ONOMARK account (100 credits per trademark search, 200 per logo check, 50 per UK lookup, 20 per Peru check, Colombia search or SME bundle, 1 per validation; recovery and confirmation are free). A register outside the covered list is rejected before charging.

# Example Use Cases

- Screen a candidate brand name in nine registers before filing, and route risky verdicts to a human for review.
- Check a supplier's UK company status, a Peruvian counterparty against the sanctions lists, and new Colombian tenders in one scheduled workflow.
- Validate VAT numbers, IBANs and email addresses at signup or invoicing time, and keep the `usage_id` of every call so any result can be recovered later.

# Getting Started

1. Create your account and API key in the [ONOMARK developer panel](https://onomark.com/developers/panel/). Keys start with `onmk_`.
2. Connect your ONOMARK account in Pipedream with that key.
3. Add any ONOMARK action to a workflow. Each action returns the API envelope: `data`, `credits_charged`, `balance_after`, `latency_ms` and `usage_id`.

Full API reference: [onomark.com/developers](https://onomark.com/developers/).

# Troubleshooting

- **401 `missing_or_invalid_api_key`** — the connected key is missing or wrong. Reconnect the account with the key from your developer panel.
- **403 `key_revoked`** — the key was revoked in the panel. Create a new key and reconnect.
- **400 `market_not_covered`** — the trademark search asked for a register outside the nine covered ones. Remove it from the **Countries** prop.
- **Insufficient credits** — top up in the developer panel; recovery and confirmation are always free.
- **A logo check outlives your workflow timeout** — the result stays stored for 7 days under the `usage_id` the Logo Check action exports; fetch it with the **Recover Result** action.
