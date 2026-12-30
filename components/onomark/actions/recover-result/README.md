# Overview

Fetch the complete stored result of a charged call by its `usage_id`. Free of charge, as many times as needed within the 7-day retention. The recovered envelope is the original response, marked `recovered: true`, with `data` identical to the original call's.

# Example Use Cases

- Collect a logo check that finished after your workflow timed out.
- Re-read a past search result without paying for the search again.

# Getting Started

Enter the **Usage ID** from the original call's response envelope (the Logo Check action also exports it as `usage_id` as soon as the check is queued).

# Troubleshooting

- **404 `usage_not_found`** — no call with that `usage_id` exists in this account. Check for typos and that the connected key belongs to the account that made the call.
- **410** — the 7-day retention has expired for that result.
- **409 `in_progress`** — the call (typically a logo check) is still running; try again shortly.
