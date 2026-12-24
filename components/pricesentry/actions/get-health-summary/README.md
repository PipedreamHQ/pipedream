# Overview

Return the monitoring health summary for the connected PriceSentry workspace: total tracked items, healthy, failing, paused and review-flagged counts, failing URLs grouped by domain, and recent runs. The summary keeps the last good observation separate from the failing check so a broken competitor page is never reported as sold out or a price change.

# Example Use Cases

- Post a daily health report to Slack and flag failing competitor domains.
- Open a ticket when a tracked item is paused on a variant mismatch.
- Gate a pricing workflow on a healthy check count before reading observations.

# Getting Started

Connect the PriceSentry app with your workspace API key, then run this action. No input is required.

# Troubleshooting

- **401 Unauthorized**: reconnect the PriceSentry app with a current workspace API key.
- **Failing items present**: open the item's `source_url` and compare the public page with the tracked variant. Repair it in the workspace before rechecking.
