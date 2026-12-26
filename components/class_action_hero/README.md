# Pipedream Class Action Hero Components

Pipedream component package for [Class Action Hero](https://classactionhero.app) — a live dataset of open US class action settlements currently accepting claims, with deadlines, fund amounts, eligibility criteria, proof requirements, and official claim URLs. Data is published under CC BY 4.0 with attribution. No auth required: anonymous calls are capped at 25 requests/day per IP, and an optional free API key (email signup at https://classactionhero.app/api/#free-key) raises the limit to 1,000 requests/day.

## Actions

- `class_action_hero-list-settlements` — list open settlements with filters for state, proof requirement, claim deadline range, and name search, plus sort and limit
- `class_action_hero-verify-settlement` — verify a settlement by name or official claim-site URL; returns status, deadline, administrator, and official claim URL
- `class_action_hero-get-deadline` — look up the claim deadline and status for a settlement by name

## Example workflows

1. **Deadline watch** — Schedule trigger (daily) → Action `List Settlements` with Deadline After set to today and Sort set to Deadline → Slack `Send Channel Message` with the settlements closing soonest.
2. **Lead enrichment** — Form or CRM trigger with a settlement name → Action `Verify Settlement` → patch the record with the official claim URL and deadline.
3. **Deadline lookup bot** — HTTP trigger carrying a settlement name → Action `Get Settlement Deadline` → respond with the deadline and claim link.
4. **State digest** — Schedule trigger (weekly) → Action `List Settlements` filtered to one state → Google Sheets `Append Row` for each new settlement.

## Links

- API documentation: https://classactionhero.app/api/
- Dataset: https://classactionhero.app/api/settlements.json
- Contact: press@classactionhero.app
