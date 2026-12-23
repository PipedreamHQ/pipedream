# Get Metadata

## Overview

Get the details of a video or audio link without downloading the file: title, duration, thumbnail, uploader and more. Choose **Basic Only** for just the essentials (title, duration, thumbnail, live flag), which is the cheapest and fastest option.

## Getting Started

1. Create a free Importly account at [importly.io](https://www.importly.io/?utm_source=pipedream&utm_medium=referral&utm_campaign=component) (no card required).
2. Create an API key on the [API key page](https://www.importly.io/dashboard/api-key).
3. Connect the account in Pipedream by pasting the key.

## Example Use Cases

- Show a link's title and thumbnail in your app before the user decides to import it.
- Read a video's duration to estimate the cost of transcribing it.
- Validate that a submitted link resolves to real media before running a heavier job.

## Troubleshooting

- A private, removed or unsupported link fails with a `code` and `message` explaining why.
- Live streams may report `duration` as `null` until they end.
