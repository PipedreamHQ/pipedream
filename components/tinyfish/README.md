# Overview

TinyFish gives workflows and AI agents live access to the web through three APIs behind one API key:

- **Search**: live web search that returns ranked results with title, URL and snippet, with filters for domains, country, language, date, news and research papers.
- **Fetch Pages**: reads up to 10 URLs as clean markdown, HTML or JSON, rendering pages that need JavaScript in a browser.
- **Web Agent**: completes a goal written in plain language on a live site, such as clicking, filling forms, navigating and extracting data, including on dynamic sites.

# Getting Started

1. Sign in to TinyFish and open the [API Keys page](https://agent.tinyfish.ai/api-keys).
2. Create an API key and copy it. Keys are shown only once.
3. Connect your TinyFish account in Pipedream and paste the key. The same key works for Search, Fetch Pages and the Web Agent.

# Example Use Cases

- **Research a topic**: Use **Search** to find relevant pages, then **Fetch Pages** to read the top results as markdown and send them to an AI step.
- **Monitor a page**: Use **Fetch Pages** on a schedule to read a pricing or changelog page, then compare it with the previous result. Turn on **Prefer Live Fetch** so each check reads the current page instead of a cached copy.
- **Automate a site**: Use **Run Web Agent** to start a task such as extracting product details, then use **Get Run** to check the status and read the result.

# Troubleshooting

- **401**: The API key is missing or invalid. Create a new key at [agent.tinyfish.ai/api-keys](https://agent.tinyfish.ai/api-keys).
- **402 or 403**: The account has no remaining credits or the feature is not enabled for the account. Check the account at [agent.tinyfish.ai](https://agent.tinyfish.ai).
- **429**: A rate limit was reached. Wait and try again, or lower how often the workflow runs.
- **Some pages are missing from Fetch Pages**: Pages that could not be read are listed in `errors` with a reason, while the others are in `results`.
