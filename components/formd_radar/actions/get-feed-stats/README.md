# Overview

Get live FormD Radar coverage stats from the public keyless stats endpoint: total parsed filings, operating startup count, stripped pooled fund count, total amount sold and total offering amount, latest filing date, industry counts, state counts, last ingest run status, checkout mode and current subscription plans.

# Example Use Cases

- Show feed freshness and coverage in an internal dashboard or Slack alert.
- Confirm the latest filing date before running an outreach campaign.
- Read current plan prices and features for a billing or reporting workflow.

# Getting Started

Run the action with no input. No API key or FormD Radar account is needed. The action returns the full stats object and exports a summary with operating startup count, total filings and total amount sold.

# Troubleshooting

- **Missing industries or states**: the stats endpoint lists only values currently present in the feed. Run the action again after the next ingestion cycle.
- **Last ingest status is not ok**: check https://formd.listingrail.com/health and retry later.
- **HTTP errors or timeouts**: retry later. The public stats endpoint also powers https://formd.listingrail.com/api/stats.
- FormD Radar data comes from public SEC EDGAR Form D filings. FormD Radar is not affiliated with the SEC and is not investment advice.
