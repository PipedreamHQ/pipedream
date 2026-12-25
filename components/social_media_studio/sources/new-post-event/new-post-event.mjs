import {
  createHmac, timingSafeEqual,
} from "crypto";
import socialMediaStudio from "../../social_media_studio.app.mjs";
import sampleEmit from "./test-event.mjs";

const EVENTS = [
  {
    label: "Post published",
    value: "post.published",
  },
  {
    label: "Post failed",
    value: "post.failed",
  },
  {
    label: "Post scheduled",
    value: "post.scheduled",
  },
  {
    label: "Post created",
    value: "post.created",
  },
];

export default {
  key: "social_media_studio-new-post-event",
  name: "New Post Event (Instant)",
  description: "Emit new event when a post in Social media studio is published, fails, is scheduled or is created. [See the documentation](https://docs.so-me.studio/webhooks/overview)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    socialMediaStudio,
    db: "$.service.db",
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
    events: {
      type: "string[]",
      label: "Events",
      description: "The post events that emit an event.",
      options: EVENTS,
      default: [
        "post.published",
        "post.failed",
      ],
    },
  },
  hooks: {
    async activate() {
      const response = await this.socialMediaStudio.createWebhook({
        data: {
          url: this.http.endpoint,
          categories: [
            "post",
          ],
          events: this.events,
          description: "Pipedream",
        },
      });
      this._setWebhook({
        id: response.id,
        secret: response.secret || null,
      });
    },
    async deactivate() {
      const webhook = this._getWebhook();
      if (webhook?.id) {
        await this.socialMediaStudio.deleteWebhook(webhook.id);
      }
      this._setWebhook(null);
    },
  },
  methods: {
    _getWebhook() {
      return this.db.get("webhook");
    },
    _setWebhook(webhook) {
      this.db.set("webhook", webhook);
    },
    // Social media studio signs each delivery with HMAC-SHA256 of the raw
    // body and the subscription's secret, sent in X-Webhook-Signature.
    _signatureMatches(secret, raw, signature) {
      if (!signature) return false;
      const expected = Buffer.from(createHmac("sha256", secret).update(raw)
        .digest("hex"));
      const provided = Buffer.from(String(signature).replace(/^sha256=/, ""));
      return expected.length === provided.length && timingSafeEqual(expected, provided);
    },
    generateMeta(body) {
      const data = body.data || {};
      const label = EVENTS.find(({ value }) => value === body.event)?.label || body.event;
      const ts = Date.parse(body.timestamp) || Date.now();
      return {
        id: `${body.event}-${data.id || ""}-${ts}`,
        summary: `${label}${data.id
          ? `: ${data.id}`
          : ""}`,
        ts,
      };
    },
  },
  async run(event) {
    const webhook = this._getWebhook();
    const raw = typeof event.bodyRaw === "string"
      ? event.bodyRaw
      : JSON.stringify(event.body);
    const signature = event.headers?.["x-webhook-signature"];
    if (webhook?.secret && !this._signatureMatches(webhook.secret, raw, signature)) {
      this.http.respond({
        status: 401,
        body: {
          error: "Invalid signature",
        },
      });
      return;
    }
    this.http.respond({
      status: 200,
    });
    const body = event.body || {};
    if (typeof body.event !== "string" || !this.events.includes(body.event)) {
      return;
    }
    this.$emit(body, this.generateMeta(body));
  },
  sampleEmit,
};
