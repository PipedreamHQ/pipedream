# Overview

Zambo is the verifiable work layer for AI: 154 tools behind one MCP endpoint, built by Brennan Zambo. Every job run through Zambo returns an AER-1 receipt, the saved record of which tool ran, what it was given, what it returned, and when. AER-1 is an open IETF draft standard for agent execution receipts (draft-zambo-aer1-26), worked with by 50+ implementers, with a public conformance corpus of 144 test vectors and 147 checks.

With the Zambo API on Pipedream, you can verify an AER-1 receipt or fetch the full receipt record inside any workflow, so a result produced by an AI agent can be rechecked before it is trusted, forwarded, or paid on. Receipt verification is public and free: no key, no account, no auth.

# Getting Started

No connected account is needed. Add the **Verify a Receipt** or **Get a Receipt** action to a workflow and pass it a receipt ID. Receipt IDs appear in every Zambo job result and on the receipt's public page at zambo.dev.

# Troubleshooting

- A verification result reports whether the saved record behind the receipt still matches what was issued. It proves the saved result was not changed after the fact; it does not judge whether the result itself was correct.
- Anyone can also recheck a receipt by hand, free, at https://zambo.dev/verify.
