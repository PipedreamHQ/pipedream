# Overview

Poll the free keyless FormD Radar preview and emit one Pipedream event for each new operating-startup Form D raise. Rows include company name, location, industry, offering and sold amounts, filing dates, exemptions, masked executive preview, masked domain hint and the direct SEC filing URL. The first run emits current matching raises (up to 50 events), and later runs emit only accession numbers not seen before.

# Example Use Cases

- Alert a sales or venture team in Slack when a newly funded startup appears in their state or industry.
- Append new operating-startup raises to Google Sheets or a CRM for deal sourcing.
- Route $1M+ technology raises filed in the last week to an outreach queue.

# Getting Started

Optionally choose **Industry**, **US State**, **Minimum Amount Sold (USD)**, **Search** and **Sort Order**, then set **Preview Rows Per Check** between 1 and 60 (default 60). The timer runs every 15 minutes by default. The trigger remembers the first preview, including rows beyond the 50-event setup cap, even if they leave the rankings and return later. Pipedream deduplicates emitted filings by accession number. No API key is needed.

# Troubleshooting

- **No events on first run**: your filters matched no rows in the current preview. Clear or widen the filters and redeploy.
- **Fewer events than expected**: the preview returns up to 60 rows without pagination. A raise that never appears in the selected window during a poll cannot trigger an event. Use **New Filings** for paid pagination.
- **Contacts are masked**: executive previews and domain hints are masked in the free preview. Use the **New Filings** trigger with a connected API key for unmasked details.
- Data comes from public SEC EDGAR Form D filings. FormD Radar is not affiliated with the SEC and is not investment advice.
