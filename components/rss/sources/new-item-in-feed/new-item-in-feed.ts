import { defineSource } from "@pipedream/types";
import rss from "../../app/rss.app";
import rssCommon from "../common/common";
import {
  readWatch, resolveWatch, type WatchCheckpoint,
} from "../common/watch";

export default defineSource({
  ...rssCommon,
  key: "rss-new-item-in-feed",
  name: "New Item in Feed",
  description: "Emit new items from an RSS or JSON feed, including changes from public Tensorust job and Instagram watches.",
  version: "1.3.0",
  type: "source",
  dedupe: "unique",
  props: {
    ...rssCommon.props,
    db: "$.service.db",
    url: {
      description: "Enter an RSS or JSON feed URL, or paste a public [Tensorust watch](https://tools.tensorust.com/research-watches) share link for personal or internal use. Customer delivery requires [separate licensing and audience reporting](https://tools.tensorust.com/commercial).",
      propDefinition: [
        rss,
        "url",
      ],
    },
    publishedAfter: {
      type: "string",
      label: "Published After",
      description: "Emit items published after the specified date in ISO 8601 format .e.g `2022-12-07T12:57:10+07:00`",
      default: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // default to one day ago
    },
  },
  hooks: {
    async activate() {
      const watch = resolveWatch(this.url);
      await this.rss.fetchAndParseFeed(watch?.url.href ?? this.url);
    },
  },
  methods: {
    ...rssCommon.methods,
    generateMeta: function (item) {
      return {
        id: this.rss.itemKey(item),
        summary: item.title,
        ts: Date.now(),
      };
    },
  },
  async run() {
    const watch = resolveWatch(this.url);
    const subscription = watch && JSON.stringify([
      watch.url.href,
      this.publishedAfter,
    ]);
    const checkpoint: WatchCheckpoint | undefined = watch && this.db.get("watch");
    const feed = watch && await readWatch(watch, checkpoint?.subscription === subscription
      ? checkpoint?.cursor
      : undefined);
    const items = feed?.items ?? await this.rss.fetchAndParseFeed(this.url);
    for (const item of items.reverse()) {
      const publishedAfter = +new Date(this.publishedAfter);
      const ts = this.rss.itemTs(item);
      if (Number.isNaN(publishedAfter) || publishedAfter > ts) {
        continue;
      }
      const meta = this.generateMeta(item);
      this.$emit(item, meta);
    }
    if (feed) {
      // The cursor advances even when a filter matched zero items.
      this.db.set("watch", {
        subscription,
        cursor: feed.cursor,
      });
    }
  },
});
