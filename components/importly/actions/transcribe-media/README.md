# Transcribe Media

## Overview

Turn a video or audio link into a transcript: plain text plus timestamped segments. Importly uses the media's captions when it has them and runs speech-to-text when it doesn't, so one call gets a transcript for any link. You can label who is speaking, add per-word timings, transcribe a language, or transcribe just part of a long recording.

## Getting Started

1. Create a free Importly account at [importly.io](https://www.importly.io/?utm_source=pipedream&utm_medium=referral&utm_campaign=component) (no card required).
2. Create an API key on the [API key page](https://www.importly.io/dashboard/api-key).
3. Connect the account in Pipedream by pasting the key.

## Example Use Cases

- Transcribe a YouTube or podcast link and send the text to an LLM step to summarize.
- Get word-timed segments to cut highlight clips on a sentence boundary.
- Transcribe minutes 10 to 15 of a three-hour recording by setting the clip range.

## Troubleshooting

- `TRANSCRIPTION_PROVIDER_REQUIRED` means you chose captions-only and the media has none. Use `auto` or `ai` to allow speech-to-text.
- Speaker labels and word timestamps always use speech-to-text, which is priced per minute of media, so set **Max Cost (USD)** for links your own users submit.
- Captions usually return within the first request; speech-to-text on long media can take longer. Turn off **Wait For Completion** and check the job later with its `jobId` if your workflow has a short timeout.
