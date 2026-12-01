import crossly from "../../crossly.app.mjs";
import {
  getHeader, verifySignature,
} from "../../common/utils.mjs";

export default {
  props: {
    crossly,
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
    db: "$.service.db",
  },
  hooks: {
    async activate() {
      const webhook = await this.crossly.createWebhook({
        data: {
          url: this.http.endpoint,
          events: [
            this.getEvent(),
          ],
          description: `Pipedream source: ${this.getEvent()}`,
        },
      });
      this._setWebhookId(webhook.id);
      this._setSecret(webhook.secret);
    },
    async deactivate() {
      const id = this._getWebhookId();
      if (id) {
        try {
          await this.crossly.deleteWebhook({
            webhookId: id,
          });
        } catch (err) {
          if (err?.response?.status !== 404) throw err;
        }
      }
      this._setWebhookId(null);
      this._setSecret(null);
    },
  },
  methods: {
    _getWebhookId() {
      return this.db.get("webhookId");
    },
    _setWebhookId(id) {
      this.db.set("webhookId", id);
    },
    _getSecret() {
      return this.db.get("secret");
    },
    _setSecret(secret) {
      this.db.set("secret", secret);
    },
    getEvent() {
      throw new Error("getEvent is not implemented");
    },
    getSummary(event) {
      return `${event.type} ${event.id}`;
    },
    generateMeta(event) {
      return {
        id: event.id,
        summary: this.getSummary(event),
        ts: Date.parse(event.created) || Date.now(),
      };
    },
  },
  async run(event) {
    const raw = typeof event.bodyRaw === "string"
      ? event.bodyRaw
      : JSON.stringify(event.body);
    const valid = verifySignature(raw, getHeader(event.headers, "crossly-signature"), this._getSecret());
    if (!valid) {
      this.http.respond({
        status: 401,
        body: "invalid signature",
      });
      return;
    }
    const body = event.body && typeof event.body === "object"
      ? event.body
      : JSON.parse(raw);
    // Every endpoint also receives `test.ping`; emit only the subscribed event.
    if (body.type === this.getEvent()) {
      this.$emit(body, this.generateMeta(body));
    }
    // Acknowledge only after the event is emitted: Crossly treats any 2xx as delivered.
    this.http.respond({
      status: 200,
      body: "ok",
    });
  },
};
