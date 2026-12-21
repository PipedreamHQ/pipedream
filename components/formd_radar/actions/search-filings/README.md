# Overview

Search operating-startup Form D raises through the paid FormD Radar REST API. Each row includes unmasked executive rosters, primary executive name and title, inferred domain, CIK, phone, address, offering and sold amounts, exemptions, SEC filing and XML URLs, and ingestion timestamp. Responses are filtered to operating startups with pooled funds and real estate vehicles stripped.

# Example Use Cases

- Enrich a CRM or outbound sequence with newly funded operating startups and their executives.
- Filter raises by industry, state, minimum amount sold and keyword, then sync results to Clay, HubSpot, Salesforce or a data store.
- Paginate through the full historical Form D feed with the **Offset** prop.

# Getting Started

1. Create a FormD Radar API key at https://formd.listingrail.com/portal on a paid plan (Scout $79/mo or $790/yr for 250 raises/mo; Pro $199/mo or $1,990/yr for unlimited raises and API access).
2. Connect the FormD Radar app in Pipedream with that API key. The key is sent in the `X-API-Key` header over HTTPS.
3. Choose optional **Industry**, **US State**, **Minimum Amount Sold (USD)** and **Search** filters. Set **Maximum Rows** between 1 and 500 (default 100) and **Offset** to paginate.

# Troubleshooting

- **401 Valid active API key required**: reconnect the FormD Radar app with an active key from https://formd.listingrail.com/portal. Keys are never logged by the component.
- **Fewer rows than requested**: the plan's monthly limit or the current result set was smaller than **Maximum Rows**. Scout plans cap requests at 250 raises per month.
- **Empty result**: widen the filters or confirm the latest filing date with **Get Feed Stats**.
- **HTTP errors or timeouts**: retry later and check https://formd.listingrail.com/health.
- Data comes from public SEC EDGAR Form D filings. FormD Radar is not affiliated with the SEC and is not investment advice.
