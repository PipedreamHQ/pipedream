# Overview

Download the free keyless CSV sample of open US federal grants (up to 25 rows). The CSV has 12 columns: opportunity ID, opportunity number, title, agency name, category name, eligibility tags, award ceiling, award floor, USAspending agency historical median, open date, close date and official Grants.gov URL.

# Example Use Cases

- Preview the GrantPulse grant schema before subscribing to the API.
- Import a small sample of grants into Google Sheets, Airtable or a data warehouse.
- Verify eligibility filters such as `nonprofit-501c3` against live federal grants.

# Getting Started

Optionally enter **Search Term** or **Eligibility**, and choose **Sample Rows** between 1 and 25 (default 10). No API key or GrantPulse account is needed. The action parses the CSV and returns one object per grant row.

# Troubleshooting

- **Only 25 rows returned**: the free CSV endpoint caps at 25 rows. Use **Export Grants** with a subscriber API key for up to 5,000 rows per call.
- **No rows returned**: clear the keyword or eligibility filter and retry.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
