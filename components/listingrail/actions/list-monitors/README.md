# Overview

List the daily data feed monitors in the connected Listingrail account with their source, location, filters, webhook URL and last check counts.

# Example Use Cases

- Find a monitor ID to use with **Get Monitor Changes** or **Delete Monitor**.
- Check which portal and location each existing feed watches.
- Read the latest new, price-changed and removed counts for every monitor in one step.

# Getting Started

Connect the Listingrail app and run this action. The result is an array of monitors; the `slots` export shows how many monitors the account plan allows.

# Troubleshooting

A 401 error means the API key is missing or invalid. An empty array means the account has no monitors yet; create one with **Create Monitor**.
