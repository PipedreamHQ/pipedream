# List Collection Items

## Overview

List the items in a playlist, channel, profile, album or podcast feed, one page at a time. Each item comes back with a link ready to send to Import Media, Transcribe Media or Get Metadata. Page through a large collection by passing the previous result's `nextCursor` back in with the same URL.

## Getting Started

1. Create a free Importly account at [importly.io](https://www.importly.io/?utm_source=pipedream&utm_medium=referral&utm_campaign=component) (no card required).
2. Create an API key on the [API key page](https://www.importly.io/dashboard/api-key).
3. Connect the account in Pipedream by pasting the key.

## Example Use Cases

- Expand a YouTube playlist or channel into a list of video links, then import or transcribe each in a loop.
- Pull a podcast feed's episodes and store the new ones.
- Walk a TikTok profile's posts a page at a time.

## Troubleshooting

- A single video's link returns `NOT_A_COLLECTION`; send a playlist, channel or feed link instead.
- Cursors expire about an hour after a collection's last page was fetched; on `INVALID_CURSOR`, start again from the first page (leave **Cursor** blank).
- Some sites don't report each item's `duration` (it comes back `null`); get it with Get Metadata.
