# Overview

[Zebracat](https://www.zebracat.ai/?utm_source=pipedream&utm_medium=referral&utm_campaign=dev-listings) is an AI video generator with an API. Send it an idea, a script or a link to a page and it makes a finished short video with voiceover and word-synced captions, ready for TikTok, Reels and YouTube Shorts. With Pipedream you can run text to video from any trigger: a new row in a sheet, a new blog post, a form answer. This makes faceless YouTube automation and a steady flow of social videos possible without opening an editor.

Every video starts as a plan: the script, the scenes, the voice and an exact price. You decide whether to make it. Planning and price estimates cost nothing; making the video is paid from your Zebracat API balance, and the **Generate Video** action refuses any video that costs more than the limit you set.

# Example Use Cases

- **Blog post to short video**: when a new post appears in an RSS feed, **Create Video** with the post's link as the brief. When **New Plan Ready (Instant)** fires, **Generate Video** with a price limit, then post the MP4 from **New Video Completed (Instant)** to your social accounts.
- **Video ideas from a spreadsheet**: each new row in a sheet becomes a video brief. Write the `task_id` back to the row and fill in the MP4 link when the video is finished.
- **Price check before you spend**: run **Estimate Video Price** on a brief to see what it would cost, for free, before a workflow commits to making it.
- **Failure alerts**: send a message to your team chat from **New Video Failed (Instant)** with the video's `task_id` and the reason.

# Getting Started

1. Sign in to Zebracat and open the [Developers page](https://studio.zebracat.ai/developers).
2. Create an API key. It starts with `sk-`. Add dollars to your API balance there too: API videos are paid from that balance.
3. In Pipedream, connect the Zebracat app and paste the key.
4. Add **Create Video** to a workflow to plan a video.
5. In a second workflow, start from **New Plan Ready (Instant)** and add **Generate Video** with the `task_id` from the event and a price limit. That workflow makes each video once its plan is ready.

The full API reference is at [docs.zebracat.ai](https://docs.zebracat.ai).

# Troubleshooting

- **401 Unauthorized**: the key is wrong or was deleted. Make a new key on the [Developers page](https://studio.zebracat.ai/developers) and reconnect the app.
- **Generate Video says the video cannot be made now**: the plan is still being written, or it has a question for you. Start the step from **New Plan Ready (Instant)**, or check the `phase` with **Get Video** first.
- **Generate Video says the price is over your limit**: nothing was spent. Raise **Price Limit (USD)**, or shorten the video.
- **409 Conflict on Generate Video**: the plan changed after it was priced. Run the step again to price and make the new plan.
- **No events from a source**: Zebracat signs every delivery, and the source drops any request whose signature does not match or that is more than five minutes old. Delete and redeploy the source to register a fresh webhook.

Questions: info@zebracat.ai.
