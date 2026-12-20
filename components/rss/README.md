# Overview

The RSS app allows users to automatically fetch and parse updates from web feeds. This functionality is pivotal for staying abreast of content changes or updates from websites, blogs, and news outlets that offer RSS feeds. With Pipedream, you can harness the RSS API to trigger workflows that enable a broad range of automations, like content aggregation, monitoring for specific keywords, notifications, and data synchronization across platforms.

## Job and Instagram watch subscriptions

In **New Item in Feed**, paste the **Share this page** link from an existing
[public watch](https://tools.tensorust.com/research-watches) into **Feed URL**.
For example, `https://tools.tensorust.com/research-watches?id=us-software-jobs&kind=new`
follows newly observed jobs. Use `nasa-posts` and `kind=updated` for changes to
Instagram engagement. Public watches normally refresh hourly.

The source reads the corresponding JSON Feed over HTTPS. It preserves change
filters, skips the initial sample, and emits changes oldest first subject to
**Published After**. Use `id` to deduplicate a change and `_tensorust.item_id`
to update a job or post. A stale sample holds the checkpoint. After a history
gap the source warns and marks recovered items with `_tensorust.truncated`.
The public history window is 24 hours and can contain up to 500 changes.

Use public watch links for personal or internal workflows. Never include
credentials. Commercial redistribution requires a separate
[application license and audience reporting](https://tools.tensorust.com/commercial).

# Example Use Cases

- **Content Syndication to Social Media**: Automate the sharing of latest blog posts or news articles from an RSS feed to social media platforms like Twitter or Facebook. When a new item appears in the RSS feed, Pipedream can post it to your social media accounts, keeping your followers engaged with fresh content.

- **Keyword Monitoring and Alerts**: Monitor an RSS feed for specific keywords or phrases and set up alerts through email or messaging apps like Slack. This is useful for PR tracking, brand monitoring, or competitive analysis. When an item containing the keyword is detected, Pipedream can trigger an alert, ensuring you're always informed about relevant mentions.

- **Content Backup to Cloud Storage**: Backup new items from an RSS feed directly to a cloud storage service like Google Drive or Dropbox. Each time a new post is published, Pipedream can create a file containing the content or link, preserving it in your storage. This can be valuable for archival purposes or content curation.
