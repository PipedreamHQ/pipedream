# Developing Pipedream components

This repository contains Pipedream's open-source components, Connect SDK packages, and supporting code. For contribution expectations and the pull-request process, see [CONTRIBUTING.md](./CONTRIBUTING.md).

## Requirements

The versions used by the repository are listed in [`.tool-versions`](./.tool-versions):

- Node.js 20.13.1
- pnpm 10.28.2

Python 3.11 and Poetry are only needed when working on Python-based components or scripts.

## Install dependencies

From the repository root:

```bash
pnpm install --frozen-lockfile
```

## Repository layout

| Path | Purpose |
| --- | --- |
| `components/` | App integrations, actions, and sources |
| `sources/` | Additional source implementations |
| `packages/`, `types/`, `helpers/` | Shared packages, SDK types, and helpers |
| `platform/` | Connect platform code and distribution files |
| `scripts/` | Build and package-validation scripts |

## Build and test

Run these commands from the repository root:

```bash
# Build all components
pnpm build

# Run the component test suite
pnpm test

# Run tests for one component or test file
pnpm exec jest components/<app-or-path> --runInBand

# Run the platform and type-package suites
pnpm platform-test
pnpm types-test
```

Use `pnpm helpers-test` when changing code under `helpers/`, and `pnpm validate:packages` when checking package metadata.

Live development against external services may require Pipedream API credentials or credentials for the target app. Keep credentials out of commits and use the Pipedream CLI or Gitpod workflow described in [CONTRIBUTING.md](./CONTRIBUTING.md#setting-up-your-component-development-environment).

## Before opening a pull request

- Keep the change focused on one component or concern.
- Update component and package versions when required by the pull request template.
- Run the relevant build and tests.
- Search existing issues and pull requests for duplicate work.
- Complete the pull request template, including the versioning and CodeRabbit checklist.
