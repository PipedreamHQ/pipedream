# Overview

List FeedRail's managed feed plans with plan ID, vertical, name, amount, currency, billing interval, display price and deliverable summary. Plans cover PropTech, US Freight and DACH feeds on monthly and annual prepay terms.

# Example Use Cases

- Compare monthly and annual FeedRail prices inside a procurement workflow.
- Filter plans for one vertical such as `freight` and post the options to Slack.
- Keep an internal pricing table in sync with https://getfeedrail.com/api/plans.

# Getting Started

Connect the FeedRail app and optionally pick a vertical (`proptech`, `freight` or `dach`). Leave it blank to list every plan. Annual plans cost 10 monthly payments.

# Troubleshooting

If the plan list is empty for a vertical, clear the vertical filter. All prices come from FeedRail's public plans endpoint and may change over time.
