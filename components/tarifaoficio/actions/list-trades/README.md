# Overview

List the 10 US home-service trades supported by TarifaOficio USA with each trade's slug, English and Spanish name, unit, default job size, service levels, frequencies and add-on IDs.

# Example Use Cases

- Look up the trade slug to pass to **Calculate Trade Price** or **Generate Bilingual Quote Draft**.
- Build a workflow that syncs the supported trade catalog into a spreadsheet or database.
- Check the available service levels, frequencies and add-on IDs for a trade before quoting a job.

# Getting Started

Connect the TarifaOficio USA app. No account or API key is required. Run the action to return all 10 supported trades in a 10-item array.

# Troubleshooting

The public API is keyless and free. If the request fails, confirm that `https://tarifa.listingrail.com/health` answers HTTP 200 from your execution environment and retry.
