# Helmate (Pipedream)

Connect [Helmate](https://helmate.ai/en) to Pipedream workflows: list projects, create expenses, and write work diaries via the public API.

**Auth:** Helmate API key (`hlm_…`) from Profile → API keys in the Helmate app.  
**Docs:** https://helmate.ai/en/api

## Actions

| Action | What it does |
|--------|----------------|
| Get Me | Validate the API key |
| List Projects | List projects the key can access |
| Create Expense | Add an expense on a project |
| Create Work Diary | Add a work diary entry on a project |

## Contribute to Pipedream registry

1. Fork https://github.com/PipedreamHQ/pipedream
2. Copy this folder to `components/helmate/` in the fork
3. Open a PR; ask Pipedream to register app auth as **API key** (`api_key`, Bearer header)
4. Also file an [APP request](https://github.com/PipedreamHQ/pipedream/issues/new?template=app---service-integration.md) with homepage `https://helmate.ai/en`

## Local SoT

This package lives in the Helmate repo under `integrations/pipedream/helmate/` until the upstream PR merges.
