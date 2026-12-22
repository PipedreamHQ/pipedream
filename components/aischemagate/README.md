# Overview

The `AISchemaGate` API (also known as Data Contract Gate) validates JSON against named contracts before that data is stored, forwarded, or shown to users. Use it to check LLM output, quarantine bad records, and return repair instructions the model can use on the next try.

# Example Use Cases

- **Validate LLM JSON before a write**: After an AI step returns text, run **Validate AI Output** against a contract. On success, send the payload to a database or HTTP endpoint. On failure, feed `repair_instructions` back into the model.

- **Ingest records with an idempotency key**: Use **Validate Record** when a webhook or queue delivers a JSON object. Pass a stable idempotency key so retries do not create duplicate audit or quarantine rows.

- **Dry-run a new contract version**: Set **Dry Run** and an optional **Contract Version** to compare a payload against a draft contract without writing usage or quarantine rows.
