# Overview

Download up to 25 rows from the public FMCSA CarrierFeed sample CSV and return them as parsed carrier objects. Rows include USDOT number, legal name, DBA name, add dates, status, street address, city, state, ZIP, phone, email, company officer, power units, trucks, drivers, fleet tier, Hazmat flag, cargo list and operation class.

# Example Use Cases

- Build a state target list with phone and email columns from the public sample before choosing a paid plan.
- Seed a Google Sheet or CRM with recent newly authorized carriers for an insurance or factoring campaign.
- Inspect the sample format and fields that a paid FMCSA CarrierFeed export delivers.

# Getting Started

Connect the FMCSA CarrierFeed app, optionally choose a US State (`All States` by default) and set Sample Rows between 1 and 25 (default 5). No API key is needed. The action returns an array of carrier objects, with numeric fields converted to numbers and `cargo_types` split into an array.

# Troubleshooting

- **Fewer rows than requested**: the chosen state had fewer recent carriers than the requested limit. When a state is selected, the action removes nationwide fallback rows so every returned row belongs to that state.
- **Contacts**: the sample CSV fills in phone, email, company officer and street address. Verify details against official FMCSA records before use.
- The public sample requests at most 25 rows per call. Paid Starter and Pro plans deliver unlimited daily CSV, JSON and NDJSON exports.
- Phone, email and officer values come from public FMCSA filings. Follow TCPA and CAN-SPAM rules for outreach.
