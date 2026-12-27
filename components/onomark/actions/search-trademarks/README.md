# Overview

Search a name across nine trademark registers in one call: the US and EU live registers, plus ONOMARK databases for Canada, Singapore, Brazil, Chile, Colombia, Peru and Ecuador. Each register answers with a verdict, up to the requested number of matches, a risk explanation and its own coverage label (live, complete, partial or degraded). One charge per call, however many registers you pick: 100 credits (75 from 500 monthly calls, 50 from 2,000). A register outside the list is rejected before charging, and a source failure is refunded in full.

# Example Use Cases

- Screen candidate brand names before filing and branch on the verdict.
- Run a weekly watch over a portfolio of names in all nine registers.

# Getting Started

Enter the **Name** to examine, pick the **Countries** (defaults to US + Canada) and optionally lower the **Limit** of matches per register. Save the returned `usage_id` if you want to recover this exact result later with the Recover Result action.

# Troubleshooting

- **400 `market_not_covered`** — a selected country is outside the nine covered registers.
- **400 `name (min 2 chars) is required`** — the name is shorter than 2 characters.
