# Overview

Search Colombian public procurement processes by keyword, category and/or department. Charges 20 credits.

The source publishes with a lag of about 4 days, and every answer states its `data_as_of`, so you always know how fresh the results are. Deadlines the source does not publish come back as `null` — never invented.

# Example Use Cases

- Get a daily digest of new tenders in your category and department.
- Watch for tenders from a specific contracting entity by keyword.

# Getting Started

Set at least one filter: **Keyword**, **Category** or **Region** (department name as published). **Limit** caps the processes returned (1-20, default 10).

# Troubleshooting

- **400 `at least one of q, category or region is required`** — all three filters were empty.
- **Fewer results than expected** — remember the source's ~4-day publication lag; check `data_as_of` in the response.
