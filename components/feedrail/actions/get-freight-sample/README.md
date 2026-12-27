# Overview

Retrieve live US FMCSA motor carrier rows from FeedRail's public sample endpoint. Each request returns up to 50 rows with USDOT number, legal name, DBA name, physical city, state, ZIP, phone, email, company officer, power units, drivers, fleet tier, operation class, cargo list, authority date and new-authority flag.

# Example Use Cases

- Pull newly authorized motor carriers for one state such as `TX` or `FL`.
- Filter carriers for an insurance or factoring segment and route the rows to a CRM or dialer.
- Test carrier fields and filters before ordering a managed daily FMCSA feed.

# Getting Started

Connect the FeedRail app, optionally enter a two-letter US state code and choose an optional segment. `insurance` keeps carriers with power units or new authority. The `factoring` segment includes carriers if they have at least one power unit or their operation class contains `FOR HIRE` or `AUTHORIZED` (case insensitive). Choose the maximum number of rows (1 to 50, default 10). No API key is needed.

# Troubleshooting

- If `filter_fallback` is true, the API returned its nationwide fallback because the state or segment matched no sample rows. The action removes those rows and returns an empty `rows` array with the flag set.
- Registered agent, phone and email values come from public FMCSA filings. Verify important records against FMCSA before making a contract or safety decision.
