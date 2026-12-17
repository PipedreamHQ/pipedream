# Overview

Scrapeless – your go-to platform for powerful, compliant web data extraction. With tools like Universal Scraping API, Scrapeless makes it easy to access and gather data from complex sites. Focus on insights while we handle the technical hurdles. Scrapeless – data extraction made simple.

# Example Use Cases

1. **Scraping API**: Endpoints for fresh, structured data from 100+ popular sites.
2. **Universal Scraping API**: Access any website at scale and say goodbye to blocks.
3. **Crawler**: Extract data from single pages or traverse entire domains.
4. **AI Scraper**: Create asynchronous tasks across eight AI engines, then retrieve the complete answer and source data.

# Getting Started

## Generating an API Key

1. If you are not a member of Scrapeless, you can sign up for a free account at [Scrapeless](https://app.scrapeless.com/passport/register).
2. Once registered, you can go to the API Key Management page to generate an API Key in the app settings.

## AI Scraper action

Use [AI Scraper](./actions/run-ai-scraper/README.md) to create a task and
automatically query it until completion in one action. Select one of eight engines,
enter a question, and configure the workflow timeout to cover the waiting budget.
On timeout, provide the returned task ID as Existing Task ID in the same action
to continue querying without creating a new task. Existing scraping and crawler
actions retain their current behavior.

### Verify the action locally

After installing the repository dependencies, run this from the repository root:

```sh
node --test components/scrapeless/common/ai-scraper.test.mjs
```

The tests stub the API calls. They require no API key and create no paid tasks.
They cover timeout recovery, invalid IDs, creation errors, rate limits and
mismatched results.
