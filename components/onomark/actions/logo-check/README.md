# Overview

Compare a name and a logo against the US or EU trademark register. Only these two registers are checked, because official logo images are retrieved and compared only where a verified official logo source exists; any other market is rejected before charging.

The check is asynchronous: the action charges 200 credits, waits for the comparison (about a minute, up to 15 minutes) and returns the full result. If the check cannot be completed, the charge is refunded in full automatically.

# Example Use Cases

- Vet a new logo before a rebrand or a filing.
- Check name + logo together after a Search Trademarks verdict looks clear on names alone.

# Getting Started

Enter the **Name**, pick the **Country** (US or EU) and paste the **Logo** as base64 (PNG, JPEG or WebP, `data:` prefix accepted, about 1 MB at most). The logo is kept only while the check runs and is deleted the moment it finishes.

# Troubleshooting

- **The workflow times out before the result arrives** — the action exports the `usage_id` as soon as the check is queued, and the result stays stored for 7 days. Fetch it with the Recover Result action.
- **400 `invalid_logo`** — the image is not a readable PNG, JPEG or WebP, or it is too large.
