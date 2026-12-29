# Overview

[Verdo](https://verdo.ink) records team decisions. Propose a question with options, collect votes or an owner's call by a deadline in Slack, Microsoft Teams or the Verdo dashboard, and keep a searchable record of what was decided and why.

With Verdo on Pipedream, a workflow can open a decision, wait for the team, and act on the outcome. The components propose, read and withdraw decisions; they never vote, approve or decide. People do.

# Example Use Cases

- **Approval gate for automations**: when a new vendor invoice lands above a threshold, **Create Decision** asks the finance team to approve it, and **New Decision Settled** pays it or files it based on the outcome.
- **Human in the loop for AI agents**: an agent proposes a change, **Create Decision** puts it to the team with a deadline, and the workflow continues only on the team's answer.
- **Decision log in other tools**: **New Decision Settled** writes every outcome, with its rationale, to Notion, a spreadsheet or a CRM record.
- **Check precedent first**: **Search Decisions** finds how the team decided the same question before, and adds it to the new decision's context.

# Getting Started

1. In Verdo, go to **Settings > API keys** and create a full-access key (it starts with `vdok_`). Draft-only keys can read decisions but cannot create or cancel them.
2. In Pipedream, connect your Verdo account and paste the key.

# Components

## Actions

- **Create Decision**: opens a decision with a question and 2 to 10 options. Optional: voting method, authority mode, deadline, participants, anonymous voting, a Slack channel for the vote card, tags and an idempotency key.
- **Get Decision**: a decision's status, the chosen option (`outcome_option_label`), the approval level (`authorization.level`) and the vote breakdown. Its `outcome` field is the later review of how the decision turned out, not the chosen option. In the **New Decision Settled** event, `data.outcome` is the chosen option.
- **List Decisions**: up to 25 decisions, newest first, filtered by title text, status, tags or creator.
- **Search Decisions**: decided decisions on a similar question. Records for reference, never approval to repeat a decision.
- **Cancel Decision**: withdraws a draft or active decision the same API key created. Cancelling decides nothing.

## Sources (instant)

- **New Decision Settled**, **New Decision Rejected**, **New Decision Cancelled**, **New Decision Expired**, **New Decision Escalated**.

Each source registers a webhook in Verdo when it is deployed and removes it when it is deleted. Every delivery is checked against its `X-Verdo-Signature` (HMAC-SHA256 with the subscription's signing secret, at most 5 minutes old); deliveries that fail the check are refused and not emitted.

# Troubleshooting

- **401 on every call**: the key was revoked, or it is not a Verdo key. Create a new one in **Settings > API keys** and reconnect.
- **403 `draft_only_key`**: the key is draft-only. Create a full-access key.
- **429 on Create Decision**: the workspace reached its plan's daily API limit or its active-decision limit. Reading decisions is not limited.
- **A source fails to deploy**: each source uses one webhook subscription, and the number a workspace can hold depends on its plan (Pro 3, Business 20). Delete unused sources, or remove subscriptions in Verdo.
