import {
  createHmac, timingSafeEqual,
} from "crypto";
import zebracat from "../../zebracat.app.mjs";

/**
 * A delivery older or newer than this, in seconds, is refused, so a captured request
 * cannot be replayed.
 */
const MAX_AGE_SECONDS = 300;

export default {
  props: {
    zebracat,
    db: "$.service.db",
    http: "$.interface.http",
  },
  hooks: {
    async activate() {
      const hook = await this.zebracat.createWebhook({
        data: {
          url: this.http.endpoint,
          name: "Pipedream",
          events: this.getEvents(),
        },
      });
      this._setHookId(hook.id);
      this._setSecret(hook.secret);
    },
    async deactivate() {
      const webhookId = this._getHookId();
      if (webhookId) {
        await this.zebracat.deleteWebhook({
          webhookId,
        });
        this._setHookId(null);
        this._setSecret(null);
      }
    },
  },
  methods: {
    _getHookId() {
      return this.db.get("hookId");
    },
    _setHookId(hookId) {
      this.db.set("hookId", hookId);
    },
    _getSecret() {
      return this.db.get("secret");
    },
    _setSecret(secret) {
      this.db.set("secret", secret);
    },
    getEvents() {
      throw new Error("getEvents is not implemented");
    },
    getSummary() {
      throw new Error("getSummary is not implemented");
    },
    /**
     * Zebracat signs "{X-Webhook-Id}.{X-Webhook-Timestamp}.{raw body}" with HMAC-SHA256,
     * keyed with the secret it returned when the webhook was registered.
     */
    isSignedByZebracat(headers, rawBody, nowSeconds = Date.now() / 1000) {
      const secret = this._getSecret();
      const signature = headers["x-webhook-signature-timestamped"];
      const id = headers["x-webhook-id"];
      const timestamp = headers["x-webhook-timestamp"];
      if (!secret || !signature || !id || !timestamp || rawBody === undefined) {
        return false;
      }
      const sentAt = Number(timestamp);
      if (!Number.isFinite(sentAt) || Math.abs(nowSeconds - sentAt) > MAX_AGE_SECONDS) {
        return false;
      }
      const expected = createHmac("sha256", secret)
        .update(`${id}.${timestamp}.`)
        .update(rawBody)
        .digest("hex");
      const given = Buffer.from(String(signature));
      const wanted = Buffer.from(expected);
      return given.length === wanted.length && timingSafeEqual(given, wanted);
    },
  },
  async run({
    body, headers, bodyRaw, rawBody,
  }) {
    if (!this.isSignedByZebracat(headers, bodyRaw ?? rawBody)) {
      console.log("Skipped a request that is not signed by Zebracat, or is older than five minutes.");
      return;
    }
    if (!this.getEvents().includes(body?.event)) {
      return;
    }
    const sentAt = Number(headers["x-webhook-timestamp"]) * 1000;
    // The delivery id stays the same on every retry, so a retried delivery is emitted once.
    this.$emit(body, {
      id: headers["x-webhook-id"],
      summary: this.getSummary(body),
      ts: Number.isFinite(sentAt)
        ? sentAt
        : Date.now(),
    });
  },
};
