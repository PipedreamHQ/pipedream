# DocFlow — Pipedream components

[DocFlow](https://getdocflow.eu) is an upload-and-sign e-signature service
(beta/POC). It is end-to-end encrypted and deliberately does **not** store
documents: ciphertext is purged 7 days after delivery, and the only record
kept is a minimal audit log (who signed, when, document SHA-256) for
12 months. Pricing plan: pay only per successfully signed document
($0.40–$0.60), 10 free documents/month, signers always free — **billing is
not charging yet during the beta**. It is a simple electronic signature
with an audit trail, not a qualified electronic signature (QES), and makes
no SOC 2 claim.

## How encryption works here

The DocFlow API is ciphertext-only. These components encrypt the PDF
locally inside the Pipedream execution with a fresh AES-256-GCM key per
process. The key is never sent to DocFlow: it rides in each signing link's
URL fragment, and **Send Document for Signature** returns it as
`document_key` so your workflow can store it — you need it later in
**Download Signed PDF** to decrypt the delivered document. If you lose the
key, nobody (including DocFlow) can decrypt the signed PDF.

## Actions

| Action | Endpoint | What it does |
|---|---|---|
| Send Document for Signature | `POST /processes` | Encrypt a PDF (from `/tmp` or base64) locally, place signature+date fields, send to 1–25 participants (sequential/parallel; signer/approver/copy roles) |
| Get Process Status | `GET /processes/{id}` | Status, signers, hashes (ciphertext stripped) |
| List Processes | `GET /processes` | Metadata-only list for the key's environment |
| Download Signed PDF | `GET /processes/{id}` | Decrypt the delivered PDF with `document_key`, write to `/tmp` |
| Get Evidence Record | `GET /processes/{id}` | SHA-256, content fingerprint, signers, timestamps, billing |
| Cancel Process | `POST /processes/{id}/cancel` | Cancel in-flight; ciphertext wiped immediately |
| Remind Signer | `POST /processes/{id}/remind` | Record a reminder in the audit trail |
| Replace Signer | `POST /processes/{id}/replace-signer` | Swap a participant who hasn't acted; fresh link |

## Source

**Process Event (Instant)** — webhook source for `process.sent / opened /
signed / approved / completed / delivered / declined / expired / cancelled /
purged / reminder`. DocFlow has no webhook-registration API: after
deploying the source, paste its endpoint URL into DocFlow Settings →
Webhooks. Deliveries are HMAC-SHA256 signed (`x-docflow-signature`),
retried up to 6 times with a deterministic event ID (deduped), metadata +
hashes only.

## Authentication

Custom API key, sent as `Authorization: Bearer <key>` (`this.$auth.api_key`).

- `df_test_...` — test environment, $0, separate wipeable data. Self-serve:
  `POST https://getdocflow.eu/api/v1/signup {"email","agent_name"}` returns
  a test key immediately, no human needed.
- `df_live_...` — real documents; human accounts create keys in
  Settings → API at getdocflow.eu.

## Example use cases

- CRM deal stage → send the MSA for signature → on `process.delivered`,
  download the signed PDF to Drive and mark the deal closed.
- Form submission (NDA request) → send NDA → Slack the signing link.
- Nightly job → list processes → remind anyone idle.

## Troubleshooting

- **401** — wrong/revoked key, or a test key reading live data (keys only
  see their own environment).
- **Signed PDF not available** — not delivered yet, or past the 7-day
  purge window (by design; keep your own copy).
- **Decrypt fails** — the `document_key` must be the one returned by the
  original send for that process.
- **429** — per-key rate limit or plan cap; the error names the cap.

API docs: https://getdocflow.eu/#/api · OpenAPI:
https://getdocflow.eu/openapi.json · MCP server (same key):
https://getdocflow.eu/mcp
