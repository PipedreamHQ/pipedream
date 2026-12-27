# Overview

Compare standard flat-rate pricing and effective hourly rates for one US home-service trade across up to 10 states. The response includes each state's labor multiplier, low, mid and high rate, effective hourly rate and calculator link, plus the trade details and a PDF quote builder link.

# Example Use Cases

- Compare house cleaning rates across Texas, California and Florida in one step.
- Benchmark six large Hispanic-contractor markets (TX, CA, FL, NY, IL, AZ) before setting a multi-state rate sheet.
- Send a Slack or email summary when one state's mid rate is higher than another.

# Getting Started

Connect the TarifaOficio USA app. Choose a trade and optional state codes and job size. Leave the state list blank to compare the default six markets. Use **List Trades** and **List States** to discover valid slugs and codes.

# Troubleshooting

- A 400 error names the invalid field, for example an unknown trade slug. Use **List Trades** to find a valid slug.
- Limit the state list to 10 states per call; split larger comparisons into multiple runs.
- The public API is keyless and free. If the request fails, confirm that `https://tarifa.listingrail.com/health` answers HTTP 200 and retry.
