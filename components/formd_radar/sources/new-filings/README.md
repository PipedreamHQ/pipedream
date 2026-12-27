# Overview

Poll the paid FormD Radar REST API and emit one Pipedream event for each new operating-startup Form D raise, with unmasked executive rosters, inferred domains, CIK, phone, address, exemptions and SEC filing links. The first run emits up to 50 raises from the first page. Later polls can emit more than 50 new raises. Pipedream deduplicates events by accession number.

# Example Use Cases

- Send newly funded startups with named executives and domains to HubSpot, Salesforce or Clay.
- Trigger personalized outreach when a company in a target industry or state files a Form D.
- Build a historical deal-flow pipeline that watches the full unmasked feed.

# Getting Started

Create a FormD Radar API key at https://formd.listingrail.com/portal on a paid plan, connect the FormD Radar app in Pipedream with that key, then optionally choose **Industry**, **US State**, **Minimum Amount Sold (USD)** and **Search**. Set **Filings Per Page** between 1 and 500 (default 100). The timer runs every 15 minutes by default. Each poll makes up to five requests. While catching up, the trigger checks the front of the feed for arrivals and resumes scanning through the last completed filing date. It emits new filings as it finds them. Before advancing past multiple pages, it checks that two full scans returned the same ordered filing IDs and dates.

When setup resumes, the trigger processes the entire overlapping page and restarts the scan if the previous page's last ID moved. It uses `ingested_at` and the polling clock to classify previously unseen same-day filings during setup. Missing or inaccurate timestamps can affect that decision. After setup, an unseen same-day ID triggers an alert. This can include a historical filing that shifted past an offset before setup ever read it.

The paid API offers offsets without a snapshot cursor. Catch-up assumes newest filing dates first, full pages until the end and a feed that eventually settles. Continuous changes can delay the tail. A filing can be missed if it disappears between reads, arrives with a date older than the completed date, or moves with other changes that leave the scanned pages looking identical.

# Troubleshooting

- **401 Valid active API key required**: reconnect the FormD Radar app with an active key from https://formd.listingrail.com/portal.
- **No events on first run**: enlarge or clear the filters, or run **Get Feed Stats** to confirm live coverage.
- **Slow catch-up**. Increase **Filings Per Page** or narrow the filters. The trigger remembers up to 5,000 recent IDs and 128 page fingerprints. Older repeats rely on Pipedream deduplication.
- **Too many existing filings**. If setup would need to exclude more than 5,000 IDs, the trigger stops before saving an incomplete list. Start with narrower filters.
- **Plan limit**: Scout plans allow up to 250 raises per month; Pro and OEM / Scale allow unlimited raises and API calls.
- Data comes from public SEC EDGAR Form D filings. FormD Radar is not affiliated with the SEC and is not investment advice.
