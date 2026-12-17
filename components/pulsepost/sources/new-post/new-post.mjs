import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import pulsepost from "../../pulsepost.app.mjs";
import sampleEmit from "./test-event.mjs";

const DAY_MS = 24 * 60 * 60 * 1000;

export default {
  key: "pulsepost-new-post",
  name: "New Post",
  description: "Emit new event when a post appears in PulsePost (draft, scheduled, published or failed). [See the documentation](https://nindzia.com/docs/api)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    pulsepost,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    channelId: {
      propDefinition: [
        pulsepost,
        "channelId",
      ],
    },
    state: {
      propDefinition: [
        pulsepost,
        "state",
      ],
    },
  },
  methods: {
    _getSeenIds() {
      return this.db.get("seenIds") || [];
    },
    _setSeenIds(ids) {
      this.db.set("seenIds", ids.slice(-1000));
    },
    async getPosts() {
      const now = Date.now();
      const posts = await this.pulsepost.listPosts({
        startDate: new Date(now - 7 * DAY_MS).toISOString(),
        endDate: new Date(now + 365 * DAY_MS).toISOString(),
      });
      return posts
        .filter((post) => post.id
          && (!this.channelId || post.channel_id === this.channelId)
          && (!this.state || post.state === this.state))
        .sort((a, b) => (a.id < b.id
          ? -1
          : a.id > b.id
            ? 1
            : 0));
    },
    generateMeta(post) {
      const text = String(post.content || post.id)
        .replace(/\s*[\r\n]+\s*/g, " ")
        .trim();
      return {
        id: post.id,
        summary: `New post: ${text.slice(0, 60)}`,
        ts: Date.parse(post.publish_date) || Date.now(),
      };
    },
    async emitEvents(max) {
      const seen = new Set(this._getSeenIds());
      const posts = await this.getPosts();
      const fresh = posts.filter((post) => !seen.has(post.id));
      const toEmit = max
        ? fresh.slice(-max)
        : fresh;
      for (const post of toEmit) {
        this.$emit(post, this.generateMeta(post));
      }
      this._setSeenIds([
        ...seen,
        ...fresh.map((post) => post.id),
      ]);
    },
  },
  hooks: {
    async deploy() {
      await this.emitEvents(25);
    },
  },
  async run() {
    await this.emitEvents();
  },
  sampleEmit,
};
