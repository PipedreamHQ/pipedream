# Overview

Create a daily Listingrail data feed monitor for one portal and location. Each check runs at 06:20 UTC, stores a diff of new, removed and price-changed listings, and posts the diff to an optional webhook.

# Example Use Cases

- Watch a city market daily and push new listings and price drops to a CRM.
- Use the returned `id` in **New Monitor Changes** to poll this monitor for daily changes.
- Track a specific price range and bedroom count over time.

# Getting Started

Connect the Listingrail app, choose a source from **List Sources**, enter a location, and optionally set filters, a webhook URL and the listings per check limit. Free keys hold 1 monitor; Starter holds 3, Growth 10 and Feed 25. Each listing read uses 1 credit except on the Feed plan.

# Troubleshooting

- 403: the plan monitor limit is reached. Delete a monitor or upgrade at https://listingrail.com/pricing/.
- 400: the location or filter is invalid for the selected portal; check the location format in **List Sources**.
- Webhook must be a public http or https URL.
