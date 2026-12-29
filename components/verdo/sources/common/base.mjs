import {
  createHmac, timingSafeEqual,
} from "node:crypto";
import verdo from "../../verdo.app.mjs";

/** Deliveries older than this are refused (replay protection). Verdo signs each retry afresh. */
export const MAX_AGE_SECONDS = 300;

/** X-Verdo-Signature is `sha256=` + HMAC-SHA256(secret, `${timestamp}.${rawBody}`), hex. */
export function verifySignature({
  secret, timestamp, signature, rawBody, nowSeconds,
}) {
  if (!secret || !timestamp || !signature) return false;
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(nowSeconds - ts) > MAX_AGE_SECONDS) return false;
  const expected = `sha256=${createHmac("sha256", secret).update(`${timestamp}.${rawBody}`)
    .digest("hex")}`;
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && timingSafeEqual(a, b);
}

export default {
  props: {
    verdo,
    db: "$.service.db",
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
  },
  methods: {
    getEventType() {
      throw new Error("getEventType is not implemented");
    },
    getSummary() {
      throw new Error("getSummary is not implemented");
    },
    _getSubscription() {
      return this.db.get("subscription") ?? {};
    },
    _setSubscription(subscription) {
      this.db.set("subscription", subscription);
    },
    generateMeta(payload) {
      const decision = payload.data ?? {};
      return {
        // Dedupe on the decision: each source watches one event, and a decision reaches it once.
        // Verdo's retries of the same delivery carry the same decision_id.
        id: payload.decision_id,
        summary: this.getSummary(payload),
        // decided_at is set once a decision has a result; otherwise use the delivery time.
        ts: Date.parse(decision.decided_at ?? payload.timestamp) || Date.now(),
      };
    },
  },
  hooks: {
    async activate() {
      const response = await this.verdo.createWebhook({
        data: {
          url: this.http.endpoint,
          event_type: this.getEventType(),
        },
      });
      // The signing secret is returned once, here; it verifies every delivery.
      this._setSubscription({
        id: response.subscription_id,
        secret: response.signing_secret,
      });
    },
    async deactivate() {
      const { id } = this._getSubscription();
      if (id) {
        await this.verdo.deleteWebhook({
          subscriptionId: id,
        });
      }
      this._setSubscription({});
    },
  },
  async run(event) {
    const headers = Object.fromEntries(Object.entries(event.headers ?? {}).map(([
      k,
      v,
    ]) => [
      k.toLowerCase(),
      v,
    ]));
    const { secret } = this._getSubscription();
    const valid = verifySignature({
      secret,
      timestamp: headers["x-verdo-timestamp"],
      signature: headers["x-verdo-signature"],
      rawBody: event.bodyRaw ?? JSON.stringify(event.body),
      nowSeconds: Math.floor(Date.now() / 1000),
    });
    if (!valid) {
      this.http.respond({
        status: 401,
        body: {
          error: "invalid signature",
        },
      });
      return;
    }
    this.http.respond({
      status: 200,
    });
    const payload = event.body;
    if (payload?.event !== this.getEventType()) return;
    this.$emit(payload, this.generateMeta(payload));
  },
};
