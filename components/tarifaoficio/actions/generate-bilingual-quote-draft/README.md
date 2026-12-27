# Overview

Generate a client-ready contractor quote draft in English, Spanish or both languages. The draft includes state-adjusted pricing, scope and schedule details, add-ons, a Zelle, Venmo, Cash App or check payment block and a link to the PDF quote builder for a bilingual quote, signed contract or invoice.

# Example Use Cases

- Draft a bilingual house cleaning quote for a Texas homeowner and send it by email or SMS.
- Produce a Spanish painting estimate for a client and paste it into WhatsApp.
- Generate an English or bilingual estimate from a new lead form before the first call.
- Build a workflow that saves each quote draft next to the client record.

# Getting Started

Connect the TarifaOficio USA app. Choose a state and trade, pick a language (bilingual by default) and optionally add the client name, business name, job size, service level, frequency, metro area, add-ons and profit margin percentage. Use **List Trades** and **List States** to discover valid inputs. The first PDF in the linked web builder is free; the API itself requires no account or key.

# Troubleshooting

- A 400 error names the invalid field, for example `addons must be an array of add-on IDs`. Use **List Trades** to find valid add-on IDs.
- Leave optional fields blank to use the API defaults for the chosen trade.
- The public API is keyless and free. If the request fails, confirm that `https://tarifa.listingrail.com/health` answers HTTP 200 and retry.
