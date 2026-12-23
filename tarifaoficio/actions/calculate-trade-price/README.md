# Overview

Calculate low, mid and high flat-rate USD price estimates for one US home-service trade in one state, including effective hourly rate, labor, materials, overhead, add-ons, net profit estimate, metro benchmarks and tier benchmarks. Pricing uses BLS OEWS wage data, BEA Regional Price Parities and 2026 state minimum wage floors.

# Example Use Cases

- Price a 3-bedroom house cleaning in Texas before sending a quote to a client.
- Compare a standard, deep and move-out cleaning estimate for the same trade and state.
- Check the Austin or Miami metro benchmark for a trade before setting a local rate.
- Set a target profit margin and read the resulting low, mid and high rate range.

# Getting Started

Connect the TarifaOficio USA app. Choose a state, trade and optional job size, service level, frequency, metro area, add-on IDs and profit margin percentage. Inputs default to Texas, Residential House Cleaning and a 20% profit margin. Use **List Trades** and **List States** to discover valid slugs and codes.

# Troubleshooting

- A 400 error names the invalid field, for example an unknown state code such as `ZZ`. Use **List States** to find a valid two-letter code.
- Leave the job size blank to use the default from **List Trades** for the selected trade.
- The public API is keyless and free. If the request fails, confirm that `https://tarifa.listingrail.com/health` answers HTTP 200 and retry.
