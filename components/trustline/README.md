# Overview

[Trustline](https://trustline.app) sends documents for e-signature. Create a document from text or a PDF, and Trustline emails each signer a signing link, in a set order if you want one. When everyone has signed you get a tamper-evident signed PDF with a separate audit certificate and a hash-chained audit trail. Trustline is built to meet ESIGN Act and UETA requirements.

# Example Use Cases

- **Send contracts from a form or CRM**: when a deal closes, send the agreement to the client with **Send Document for Signature**.
- **File signed PDFs automatically**: on **New Document Completed**, download the signed PDF and audit certificate and save them to cloud storage.
- **Track signing progress**: look up a document with **Get Document Status** to see which signers have viewed or signed.

# Getting Started

Create an API key in Trustline under Agents and API keys (https://trustline.app/app/agents) and paste it when you connect your Trustline account in Pipedream. Sending needs an active plan or trial: Solo $9/month, Team $19/month or Operator $49/month, each starting with a 14-day trial (card required).

# Troubleshooting

- `402 plan_required`: the account has no plan or trial yet. Open the checkout link in the error, start the trial, then retry.
- `401 unauthorized`: the API key is wrong or was revoked. Create a new key in Trustline.
- Errors are JSON with a code and a next step: https://trustline.app/docs/agents/errors
