# Overview

Poll the paid FormD Radar REST API and emit one Pipedream event for each new operating-startup Form D raise, with unmasked executive rosters, inferred domains, CIK, phone, address, exemptions and SEC filing links. The first run emits current matching raises (up to 50 events), and later runs emit only accession numbers not seen before.

# Example Use Cases

- Send newly funded startups with named executives and domains to HubSpot, Salesforce or Clay.
- Trigger personalized outreach when a company in a target industry or state files a Form D.
- Build a historical deal-flow pipeline that watches the full unmasked feed.

# Getting Started

Create a FormD Radar API key at https://formd.listingrail.com/portal on a paid plan, connect the FormD Radar app in Pipedream with that key, then optionally choose **Industry**, **US State**, **Minimum Amount Sold (USD)** and **Search**. Set **Filings Per Page** between 1 and 500 (default 100). The timer runs every 15 minutes by default. Each run reads up to five pages and resumes on the next poll if needed. The trigger checks the entire last filing date for new accession numbers. Filings added with an older date can be missed.

# Troubleshooting

- **401 Valid active API key required**: reconnect the FormD Radar app with an active key from https://formd.listingrail.com/portal.
- **No events on first run**: enlarge or clear the filters, or run **Get Feed Stats** to confirm live coverage.
- **Plan limit**: Scout plans allow up to 250 raises per month; Pro and OEM / Scale allow unlimited raises and API calls.
- Data comes from public SEC EDGAR Form D filings. FormD Radar is not affiliated with the SEC and is not investment advice.
