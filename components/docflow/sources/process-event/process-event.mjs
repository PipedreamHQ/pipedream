import app from "../../docflow.app.mjs";
import { PROCESS_EVENTS, verifyWebhookSignature } from "../../common/crypto.mjs";

export default {
  key: "docflow-process-event-instant",
  name: "Process Event (Instant)",
  description: "Emit an event when a DocFlow signing process changes state (sent, opened, signed, delivered, declined, expired, …). After deploying, copy this source's endpoint URL into DocFlow Settings → Webhooks at getdocflow.eu — DocFlow has no webhook-registration API. Deliveries are HMAC-SHA256 signed, retried up to 6 times with the same deterministic event ID (deduped here), and carry metadata + hashes only — never document content or keys. [See the documentation](https://getdocflow.eu/#/api)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    app,
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
    events: {
      type: "string[]",
      label: "Events",
      description: "Which DocFlow events to emit. Leave empty for all events.",
      options: PROCESS_EVENTS,
      optional: true,
    },
    webhookSecret: {
      type: "string",
      label: "Webhook Secret",
      description: "Your signing secret (`whsec_...`) from DocFlow Settings → Webhooks. When set, deliveries with a bad `x-docflow-signature` are rejected. Strongly recommended.",
      secret: true,
      optional: true,
    },
  },
  methods: {
    _respond(status, body) {
      this.http.respond({
        status,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
    },
  },
  async run(event) {
    const headers = event.headers || {};
    const body = event.body || {};
    if (this.webhookSecret) {
      const rawBody = typeof event.bodyRaw === "string"
        ? event.bodyRaw
        : JSON.stringify(body);
      const signature = headers["x-docflow-signature"] || "";
      if (!verifyWebhookSignature(rawBody, signature, this.webhookSecret)) {
        this._respond(401, { error: "Invalid signature" });
        return;
      }
    }
    const eventName = body.event || headers["x-docflow-event"] || "";
    if (this.events && this.events.length > 0 && eventName && !this.events.includes(eventName)) {
      this._respond(200, { ok: true, ignored: eventName });
      return;
    }
    const eventId = headers["x-docflow-event-id"] || body.id || `${eventName}-${Date.now()}`;
    this.$emit(
      {
        ...body,
        event: eventName,
        event_id: eventId,
        attempt: Number(headers["x-docflow-attempt"] || 1),
      },
      {
        id: eventId,
        summary: `DocFlow ${eventName || "event"}${body.process_id ? ` — ${body.process_id}` : ""}`,
        ts: Date.now(),
      },
    );
    this._respond(200, { ok: true });
  },
};
