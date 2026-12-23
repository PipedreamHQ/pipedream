# Import Media

## Overview

Download the video or audio behind a link (YouTube, TikTok, X, Instagram, podcasts and 1,000+ other sites) and get a signed download URL for the file. The call runs on Importly's servers, so it keeps working from a deployed workflow where fetching the media yourself tends to fail. You can import audio only, pick the quality, cut out just a clip, transcribe the file in the same job, and copy the file straight to your own S3 bucket.

## Getting Started

1. Create a free Importly account at [importly.io](https://www.importly.io/?utm_source=pipedream&utm_medium=referral&utm_campaign=component) (no card required).
2. Create an API key on the [API key page](https://www.importly.io/dashboard/api-key).
3. Connect the account in Pipedream by pasting the key.

## Example Use Cases

- Save a user-submitted video link to your storage bucket and keep the download URL in a database row.
- Pull the audio of a podcast episode as an MP3 to feed a downstream summarizer.
- Cut a short clip out of a long video and attach it to a Slack message.

## Troubleshooting

- A job that costs more than **Max Cost (USD)** fails with `MAX_COST_EXCEEDED` and the price instead of running. Raise the cap, lower the quality, or set audio only.
- If your balance can't cover the import at the requested quality, the job fails with `INSUFFICIENT_BALANCE` and the quality your balance would cover.
- Turn off **Wait For Completion** for very large files, then check the job with a later step using its `jobId`.
