# Overview

List the current FormD Radar subscription plans from the public keyless stats feed. Each plan includes its id, name, annual savings, monthly raise limit and features. `price_usd` and `price_cents` give the amount billed for the stated `interval` (month or year). `monthly_equiv_usd` gives the monthly equivalent, rounded to whole dollars.

# Example Use Cases

- Display current plan prices and limits in an internal comparison or billing workflow.
- Check the monthly and annual prices before recommending a plan to a user.
- Route users to the right plan page or checkout link from a support workflow.

# Getting Started

Run the action with no input. No API key or FormD Radar account is needed. The action returns an array of plan objects for Scout, Pro, OEM / Scale and their annual prepaid variants.

# Troubleshooting

- **Plan list changed**: the action reads live values from https://formd.listingrail.com/api/stats. Re-run the action to refresh.
- **Need checkout links**: this action returns plan metadata only and does not create subscriptions or charge cards. Subscribe at https://formd.listingrail.com/#pricing.
- **HTTP errors or timeouts**: retry later and check https://formd.listingrail.com/health.
- FormD Radar is operated by Listingrail from the European Union (Bulgaria). Billing runs through Stripe.
