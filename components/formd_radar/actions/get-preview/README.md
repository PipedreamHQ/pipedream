# Overview

Get recent operating-startup Form D raises from the free keyless FormD Radar preview. Rows include accession number, company name, entity type, city, state, year of incorporation, industry group, total offering amount, total amount sold, first sale date, filed date, exemptions, masked executive preview, executive title, executive count, masked domain hint and the direct SEC filing URL.

# Example Use Cases

- Build a daily deal-flow list of recent US startup raises without an API key.
- Filter technology or biotechnology raises in one state above a minimum amount sold.
- Preview the schema and live rows before connecting a paid FormD Radar API key.

# Getting Started

Choose any optional filters: **Industry**, **US State**, **Minimum Amount Sold (USD)**, **Search**, **Sort Order** and **Maximum Rows** (1 to 60, default 25). Leave industry and state on `All industries` and `All states` to include every sector and state. The action returns an array of filing objects.

# Troubleshooting

- **No rows returned**: widen the filters or clear the keyword search. The preview covers operating startups with pooled funds stripped, so some historical filings are intentionally excluded.
- **Contacts are masked**: executive names and domains are masked in the free preview. Use **Get Sample CSV** for unredacted sample rows or connect a paid API key and use **Search Filings**.
- **HTTP 422 on limit**: keep **Maximum Rows** between 1 and 60; the preview endpoint rejects larger limits.
- Data comes from public SEC EDGAR Form D filings. FormD Radar is not affiliated with the SEC and is not investment advice.
