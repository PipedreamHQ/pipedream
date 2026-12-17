import {
  createHash, createHmac, timingSafeEqual,
} from "crypto";
import whatsable from "../../whatsable.app.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "whatsable-new-message",
  name: "New Incoming Message (Instant)",
  description: "Emit new event when a WhatsApp message arrives at your Whatsable number. After deploying, copy this source's endpoint URL and add it in Whatsable under **Settings → Webhooks** with **Send to: Your own server** and **Incoming messages** ticked. [See the documentation](https://docs.whatsable.app/features/webhooks)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    whatsable,
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
    signingSecret: {
      type: "string",
      label: "Signing Secret",
      description: "If you turned on **Sign requests** when adding the webhook in Whatsable, paste its signing secret here. Requests without a valid `X-Notifyer-Signature-256` signature will then be rejected.",
      secret: true,
      optional: true,
    },
  },
  methods: {
    _isValidSignature(event) {
      const timestamp = event.headers["x-notifyer-timestamp"];
      const signature = event.headers["x-notifyer-signature-256"];
      if (!timestamp || !signature) return false;
      if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
      const rawBody = event.bodyRaw ?? JSON.stringify(event.body);
      const expected = "sha256=" + createHmac("sha256", this.signingSecret)
        .update(`${timestamp}.${rawBody}`)
        .digest("hex");
      const a = Buffer.from(signature);
      const b = Buffer.from(expected);
      return a.length === b.length && timingSafeEqual(a, b);
    },
    generateMeta(body, rawBody) {
      // Whatsable webhook payloads have no event ID, and user_last_message_time is in
      // whole seconds, so two messages sent in the same second would share a
      // phone + time key. Whatsable stores each delivery's payload and resends the
      // same bytes on retry, so a hash of the body is the same for a retry and
      // different for distinct messages.
      const phone = body.phone_number;
      const time = body.user_last_message_time;
      const id = createHash("sha256").update(rawBody ?? JSON.stringify(body))
        .digest("hex");
      const ts = Number.isFinite(Number(time)) && time != null
        ? Number(time) * 1000
        : Date.now();
      return {
        id,
        summary: `New message from ${body.recipient_name || phone || "unknown sender"}`,
        ts,
      };
    },
  },
  async run(event) {
    if (this.signingSecret && !this._isValidSignature(event)) {
      this.http.respond({
        status: 401,
        body: "Invalid signature",
      });
      return;
    }
    this.http.respond({
      status: 200,
    });

    const { body } = event;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      console.log("Ignoring request with a non-object body");
      return;
    }
    // Outgoing-message deliveries carry `incoming_message: false`; skip them.
    if (body.incoming_message === false) {
      return;
    }
    this.$emit(body, this.generateMeta(body, event.bodyRaw));
  },
  sampleEmit,
};
