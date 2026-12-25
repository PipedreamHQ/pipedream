# Overview

[Social media studio](https://so-me.studio) schedules and publishes posts to X, LinkedIn, Instagram, Facebook, TikTok, YouTube, Threads, Pinterest, Bluesky, Mastodon, Google Business Profile and more from one place. It also has a shared inbox for comments and messages, team approvals, analytics, Platform Sync (copy posts between your own accounts) and Auto-share (post new items from a website or feed).

With the Pipedream integration you can create and schedule posts from any other app, manage drafts, media, approvals and the inbox, read analytics, and start workflows when a post is published, fails or is scheduled.

The actions run the same 79 tools that the Social media studio connectors for Claude and ChatGPT use:

- **Posts:** Find Posts, Find Post, Create Post, Update Post, Schedule Post, Unschedule Post, Delete Post, Retry Failed Post, Resubmit Post, Find Posts by Date
- **Media:** Check Media Compatibility, Find Media Rules, Find Media Files, Find Media Files by Name, Find Media File, Find Media Folders, Create Media Upload URLs, Create Media Upload Link, Find Media Upload Link
- **Accounts:** List Connected Accounts, Find Account, Find Pinterest Boards, Find Google Business Profile Locations, Find Discord Channels, Find Slack Channels, Find TikTok Creator Info
- **Approvals:** List Posts Waiting for Approval, Approve Post, Reject Post, Update Review Comment
- **Team notes:** Find Team Notes on a Post, Add Team Note to a Post, Update Team Note, Delete Team Note, List Team Members, Mark Team Notes as Read
- **Drafts:** Find Drafts, Find Draft, Create Draft, Update Draft, Delete Draft, Publish or Schedule a Draft
- **Inbox:** Find Conversations, Find Conversation Messages, Reply to a Conversation, Update Conversation, Find Saved Replies, Edit Message, Delete Message, Hide or Unhide a Comment, Get Inbox Overview, Find Messages by Text, React to a Message, Send Private Reply, Assign Conversation, Update Conversations in Bulk
- **Analytics:** Find Post Analytics, Find Analytics Overview, Find Top Posts, Find Account Analytics, Find Account Content Analytics
- **Platform Sync:** Get Platform Sync Overview, Find Platform Sync History, Create Platform Sync Rule, Update Platform Sync Rule, Pause Platform Sync Rule, Resume Platform Sync Rule, Delete Platform Sync Rule, Retry Platform Sync Copy, Cancel Platform Sync Copy
- **Auto-share:** List Auto-Share Sources, Find Auto-Share Source Options, List Auto-Share Rules, Find Auto-Share Items, Create Auto-Share Rule, Update Auto-Share Rule, Enable or Disable Auto-Share Rule, Run Auto-Share Rule Now, Delete Auto-Share Rule

# Example Use Cases

- **Publish from a content calendar:** when a row in Google Sheets or Airtable is marked ready, create a post for your connected accounts and schedule it.
- **Tell the team when a post fails:** with the **New Post Event (Instant)** source, send a Slack message with the platform's reason whenever a post fails.
- **Answer the inbox faster:** find new conversations, reply with a saved reply or assign them to a team member.
- **Weekly report:** each Monday, get the analytics overview and the top posts and email them to your manager.

# Getting Started

1. Sign in to [Social media studio](https://app.so-me.studio) and connect your social accounts.
2. Open **Settings > API** and create an API key. It starts with `sk_live_` and works for one workspace.
3. In Pipedream, connect the Social media studio app and paste the API key.
4. Add any Social media studio action or the **New Post Event (Instant)** source to your workflow.

# Troubleshooting

- **401 Unauthorized:** the API key is wrong or was deleted. Create a new key in Settings > API and reconnect the app.
- **400 with a message:** Social media studio refused the action and says why (for example a missing Pinterest board or a video that is too long for the platform). The message names what to change.
- **Credits:** each action uses the workspace's MCP credits (1 for a read, 2 for a change, 3 for analytics), and so does loading a dropdown. See [the documentation](https://docs.so-me.studio/mcp/automation-builders).
- **The source receives nothing:** webhooks need a plan with webhooks (not Lite). Check the webhook subscriptions in Social media studio.
