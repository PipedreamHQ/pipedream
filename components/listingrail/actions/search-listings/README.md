# Overview

Search live sale or rental listings on one Listingrail portal source and return normalized rows in a 23-column schema. Each returned listing uses 1 credit.

# Example Use Cases

- Pull current rental listings for a city into a spreadsheet or CRM.
- Run a market snapshot for one portal before creating a daily monitor.
- Compare price and bedroom filters across portals with one workflow.

# Getting Started

Connect the Listingrail app, pick a source from **List Sources**, enter a location such as `Austin, TX` or `Manchester`, and optionally set a listing type, price range and bedroom minimum. A free key includes 250 credits per month; failed portal reads cost no credits.

# Troubleshooting

- 401: check the API key at https://listingrail.com/#key.
- 402: no credits remain. Upgrade at https://listingrail.com/pricing/ or use a top-up pack.
- 502: the portal could not be read and nothing was charged. Retry later.
- Unknown location: use the location format shown by **List Sources** for that portal.
