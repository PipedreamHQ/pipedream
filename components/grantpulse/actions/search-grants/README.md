# Overview

Search open US federal grant opportunities from Grants.gov through the keyless GrantPulse REST API. Filter by keyword, category, eligibility, agency, closing window and minimum award, and sort by closing date, award ceiling or newest open date.

Each result includes grant ID, opportunity number, title, agency name and slug, category, eligibility tags, award ceiling and floor, estimated funding, USAspending agency historical median, open and close dates, days until close, CFDA numbers and official Grants.gov URL.

# Example Use Cases

- Find open NIH, NSF or HHS grants matching a research keyword.
- List 501(c)(3) or SBIR-eligible grants closing within 60 days.
- Sort by award ceiling to find the largest federal funding opportunities first.
- Feed a grant pipeline or spreadsheet from a scheduled workflow.

# Getting Started

Run the action with a search term, category or eligibility filter. No API key or GrantPulse account is needed. **Maximum Rows** accepts 1 to 1000 (default 50) and the action paginates `/api/grants` internally up to that count. Use **Offset** to skip earlier results.

# Troubleshooting

- **No grants returned**: check the spelling of the agency slug, clear the keyword or widen **Closing Within Days**. Run **List Agencies** to see active agency slugs.
- **Only open grants appear**: expired Grants.gov opportunities are excluded from search results by design.
- **Award ceiling shows null**: some Grants.gov opportunities do not list a ceiling. Use the USAspending agency historical median as a benchmark.
- Data uses the Grants.gov API but is not endorsed or certified by HHS. GrantPulse is not affiliated with Grants.gov or USAspending.gov.
