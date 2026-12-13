import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import usenadia from "../../usenadia.app.mjs";
import sampleEmit from "./test-event.mjs";

const DAY_MS = 24 * 60 * 60 * 1000;
// Every poll reads the posts of the last two days: a post can be confirmed as
// published a while after its date (a TikTok upload, for instance).
const LOOKBACK_MS = 2 * DAY_MS;
// On deploy, the most recent published posts of the last 30 days.
const DEPLOY_LOOKBACK_MS = 30 * DAY_MS;
const DEPLOY_MAX_EVENTS = 25;

export default {
  key: "usenadia-new-published-post",
  name: "New Published Post",
  description: "Emit new event when a post is published on one of your channels. [See the documentation](https://usenadia.com/docs/public-api/posts/overview#list-posts)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    usenadia,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    workspaceId: {
      propDefinition: [
        usenadia,
        "workspaceId",
      ],
      description: "Only the posts of the channels of this workspace",
    },
    channelId: {
      propDefinition: [
        usenadia,
        "channelId",
        (c) => ({
          workspaceId: c.workspaceId,
        }),
      ],
      description: "Only the posts of this channel",
      optional: true,
    },
    includeImported: {
      type: "boolean",
      label: "Include Posts Made Outside UseNadia",
      description: "Also emit the publications UseNadia found on the channel but did not publish itself (made in the platform's own app, for example)",
      default: false,
      optional: true,
    },
  },
  hooks: {
    async deploy() {
      await this.emitPublishedPosts({
        lookbackMs: DEPLOY_LOOKBACK_MS,
        max: DEPLOY_MAX_EVENTS,
      });
    },
  },
  methods: {
    /**
     * @param {object} post - A post of the list
     * @returns {object} The event metadata
     */
    generateMeta(post) {
      return {
        id: post.id,
        summary: `New published post: ${this.usenadia.postLabel(post)}`,
        ts: Date.parse(post.publishDate) || Date.now(),
      };
    },
    /**
     * Emits the published posts of the window, oldest first.
     * @param {object} opts - Options
     * @param {number} opts.lookbackMs - How far back to read
     * @param {number} [opts.max] - Only the most recent ones
     */
    async emitPublishedPosts({
      lookbackMs, max,
    }) {
      const end = new Date();
      const start = new Date(end.getTime() - lookbackMs);
      const { posts = [] } = await this.usenadia.listPosts({
        params: {
          startDate: start.toISOString(),
          endDate: end.toISOString(),
          workspace: this.workspaceId || undefined,
          integration: this.channelId || undefined,
        },
      });

      let published = posts
        .filter((post) => post.state === "PUBLISHED")
        .filter((post) => this.includeImported || post.creationMethod !== "IMPORT")
        .sort((a, b) => Date.parse(a.publishDate) - Date.parse(b.publishDate));
      if (max) {
        published = published.slice(-max);
      }

      for (const post of published) {
        this.$emit(post, this.generateMeta(post));
      }
    },
  },
  async run() {
    await this.emitPublishedPosts({
      lookbackMs: LOOKBACK_MS,
    });
  },
  sampleEmit,
};
