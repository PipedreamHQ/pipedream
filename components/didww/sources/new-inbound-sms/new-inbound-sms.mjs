import { createHash } from "crypto";
import didww from "../../didww.app.mjs";

export default {
  key: "didww-new-inbound-sms",
  name: "New Inbound SMS (Instant)",
  description: "Emit new event when one of your DIDWW numbers receives an SMS. After deploying, create an **SMS to HTTP IN** trunk in the DIDWW User Panel with **Request URL** set to this source's endpoint, **HTTP method** `POST`, **Body type** `JSON` and this request body: `{\"from\":\"{SMS_SRC_ADDR}\",\"to\":\"{SMS_DST_ADDR}\",\"text\":\"{SMS_TEXT}\",\"time\":\"{SMS_TIME}\"}`. Then assign your DIDs to that trunk. [See the documentation](https://doc.didww.com/sms/sms-trunks/technical-data/http-specification.html)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    didww,
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
  },
  methods: {
    parseBody(body) {
      if (body && typeof body === "object") {
        return body;
      }
      if (typeof body === "string") {
        try {
          return JSON.parse(body);
        } catch {
          return Object.fromEntries(new URLSearchParams(body));
        }
      }
      return {};
    },
    normalize(payload) {
      // Accept both the recommended body template and DIDWW's placeholder names.
      // A value still shaped like "{PLACEHOLDER}" was not substituted by DIDWW: ignore it.
      const id = payload.id ?? payload.SMS_UUID;
      return {
        id: typeof id === "string" && /^\{[A-Z_0-9]+\}$/.test(id)
          ? undefined
          : id,
        from: payload.from ?? payload.SMS_SRC_ADDR,
        to: payload.to ?? payload.SMS_DST_ADDR,
        text: payload.text ?? payload.SMS_TEXT,
        time: payload.time ?? payload.SMS_TIME,
        raw: payload,
      };
    },
    generateMeta(sms) {
      const id = sms.id || createHash("sha256")
        .update(`${sms.from}|${sms.to}|${sms.time}|${sms.text}`)
        .digest("hex");
      const ts = Date.parse(sms.time);
      return {
        id,
        summary: `New SMS from ${sms.from} to ${sms.to}`,
        ts: Number.isNaN(ts)
          ? Date.now()
          : ts,
      };
    },
  },
  async run(event) {
    // Acknowledge right away: DIDWW retries non-2xx responses for up to an hour.
    this.http.respond({
      status: 200,
    });

    const sms = this.normalize({
      ...event.query,
      ...this.parseBody(event.body),
    });
    if (!sms.from || !sms.to) {
      console.log("Request does not look like a DIDWW inbound SMS. Skipping.");
      return;
    }
    this.$emit(sms, this.generateMeta(sms));
  },
};
