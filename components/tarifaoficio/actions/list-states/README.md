# Overview

List all 50 US states supported by TarifaOficio USA with each state's two-letter code, slug, English and Spanish name, labor multiplier, 2026 minimum wage, sales tax percentage and metro areas.

# Example Use Cases

- Look up the state code to pass to **Calculate Trade Price** or **Generate Bilingual Quote Draft**.
- Build a workflow that compares a state's minimum wage and labor multiplier against your rates.
- Load the list of supported metro areas for a state before calling **Calculate Trade Price**.

# Getting Started

Connect the TarifaOficio USA app. No account or API key is required. Run the action to return all 50 states in an array.

# Troubleshooting

The public API is keyless and free. If the request fails, confirm that `https://tarifa.listingrail.com/health` answers HTTP 200 from your execution environment and retry.
