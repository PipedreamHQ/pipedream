# Overview

Search newly authorized US DOT / FMCSA motor carriers from the public FMCSA CarrierFeed preview endpoint. Each call returns up to 60 carrier records with USDOT number, legal name, DBA name, physical city, state, ZIP, power units, trucks, drivers, fleet tier, Hazmat flag, cargo list, operation class, authority add date and masked contact fields.

# Example Use Cases

- Pull newly authorized carriers for one state such as `TX` or `FL` into a Google Sheet.
- Filter for `Hazmat` cargo or for-hire authority before routing carriers to an insurance or factoring pipeline.
- Find carriers added in the last 7 days in a fleet tier such as `enterprise`.
- Search by company name or city to review recent authorities before downloading the sample CSV.

# Getting Started

Connect the FMCSA CarrierFeed app and set any optional filters: US State, Fleet Tier, Cargo Type (text matched against FMCSA cargo flags, e.g. `Hazmat` or `General Freight`), Authority Class (`for_hire` or `private`), New Authority Within Days (1 to 365), Search text and Maximum Rows (1 to 60, default 10). No API key is needed. The action returns an array of carrier objects.

# Troubleshooting

- If the action returns an empty array, no carriers in the current feed matched every filter. Clear a filter or run **Get Feed Stats** to check live coverage.
- Phone, email and officer values are masked in preview records. Use **Get Sample CSV** for the public sample rows with those fields filled in, or a paid Starter or Pro plan for the full unmasked daily feed.
- Records come from public FMCSA filings. Verify important details against FMCSA before making a contract or safety decision.
