# Overview

List the current FMCSA CarrierFeed subscription plans and prices from the public stats endpoint. Each plan object includes the plan id, name, monthly or annual price in USD, billing period, annual savings, monthly equivalent, monthly limit and feature list.

# Example Use Cases

- Show current Starter and Pro pricing in an internal approval or reporting workflow.
- Compare monthly and annual prepaid prices before referring a team to the paid feed.
- Build an alert when plan prices change in the public stats response.

# Getting Started

Connect the FMCSA CarrierFeed app and run the action. It takes no inputs and returns an array of plan objects. No API key is needed.

# Troubleshooting

- Prices come from https://fmcsa.listingrail.com/api/stats and match the pricing section on https://fmcsa.listingrail.com/#pricing.
- If the list is empty, check https://fmcsa.listingrail.com/health and retry.
- The action only reads plan data. It does not create a subscription or start a checkout.
