# Overview

Download the free unredacted sample CSV of operating-startup Form D raises and return parsed filing objects. The CSV has 15 columns: filed date, company name, industry group, state, city, total offering amount, total amount sold, first sale date, primary executive name, primary executive title, inferred domain, exemptions, year of incorporation, accession number and SEC filing URL.

# Example Use Cases

- Preview the exact CRM-ready columns for Clay, HubSpot or Apollo before importing.
- Seed a spreadsheet or CRM with recent operating-startup raises and named executives.
- Test a workflow that sends newly funded companies to a sales queue.

# Getting Started

Set **Sample Rows** between 1 and 25 (default 10) and run the action. No API key is needed. Comment lines and quoted CSV values are handled, numeric amount columns become numbers or `null`, and `exemptions` is split into an array.

# Troubleshooting

- **Fewer rows than requested**: the public sample feed had fewer matching operating startups than the requested limit.
- **Empty result**: retry later or check https://formd.listingrail.com/api/stats for the latest filing date.
- **Need the full feed**: paid Scout ($79/mo or $790/yr), Pro ($199/mo or $1,990/yr) and OEM / Scale ($499/mo or $4,990/yr) plans unlock the full daily feed, unmasked rosters and REST API at https://formd.listingrail.com/#pricing.
- Data comes from public SEC EDGAR Form D filings. FormD Radar is not affiliated with the SEC and is not investment advice.
