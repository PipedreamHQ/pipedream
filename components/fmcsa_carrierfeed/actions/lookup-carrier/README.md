# Overview

Look up one US DOT / FMCSA motor carrier by USDOT number from the public FMCSA CarrierFeed preview endpoint. The action returns the carrier record with legal name, DBA name, physical city, state, ZIP, power units, trucks, drivers, fleet tier, Hazmat flag, cargo list, operation class, authority add dates and masked contact fields.

# Example Use Cases

- Enrich a USDOT number from a form, spreadsheet or CRM record with carrier details.
- Check a carrier's fleet tier, cargo and authority class before assigning a lead.
- Confirm a recently authorized carrier exists in the feed before adding it to an outreach sequence.

# Getting Started

Connect the FMCSA CarrierFeed app and enter the USDOT Number, for example `5320600`. No API key is needed. The action returns a single carrier object.

# Troubleshooting

- **Invalid USDOT number**: enter a number with at least one digit. Leading `USDOT` text and punctuation are stripped before the lookup.
- **Carrier not found**: only carriers in the newly authorized feed are returned. Check the number at https://fmcsa.listingrail.com/usdot-lookup.
- Phone, email and officer values are masked in preview records. A paid Starter or Pro plan unlocks unmasked contacts through the carrier portal and REST API.
- Records come from public FMCSA filings. FMCSA CarrierFeed is not affiliated with FMCSA.
