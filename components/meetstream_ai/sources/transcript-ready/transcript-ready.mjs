import {
  createHash, createHmac, timingSafeEqual,
} from "node:crypto";

function digest(value) {
  return createHash("sha256").update(value)
    .digest();
}

export default {
  key: "meetstream_ai-transcript-ready",
  name: "New Ready Transcript (Instant)",
  description: "Emit new completed post-call transcript event from a signed workspace endpoint or private per-bot callback. [See the documentation](https://docs.meetstream.ai/guides/webhooks/webhooks-and-events)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
    signingSecret: {
      type: "string",
      label: "Workspace Webhook Signing Secret",
      secret: true,
      optional: true,
      description: "Use the signing secret generated for this endpoint in MeetStream. Illustrative only: `example-signing-secret`. Takes precedence over a per-bot token.",
    },
    callbackToken: {
      type: "string",
      label: "Per-bot Callback Token",
      secret: true,
      optional: true,
      description: "For unsigned per-bot callbacks, generate 32 random bytes as hex and append /<token> to the source URL. Format example only, never use this value: `0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef`.",
    },
  },
  async run({
    method, path, headers, bodyRaw,
  }) {
    const respond = (status) => this.http.respond({
      status,
    });
    if (method !== "POST") return respond(405);
    if (!this.signingSecret && !this.callbackToken) return respond(503);
    if (typeof bodyRaw !== "string") return respond(400);
    if (this.signingSecret) {
      const signature = headers["x-meetstream-signature"];
      if (!/^sha256=[0-9a-f]{64}$/i.test(signature || "")) return respond(401);
      const actual = createHmac("sha256", this.signingSecret).update(bodyRaw)
        .digest();
      if (!timingSafeEqual(actual, Buffer.from(signature.slice(7), "hex"))) return respond(401);
    } else {
      if (!/^[0-9a-f]{64}$/i.test(this.callbackToken)) return respond(503);
      if (!timingSafeEqual(digest(path || ""), digest(`/${this.callbackToken}`))) return respond(401);
    }

    let event;
    try {
      event = JSON.parse(bodyRaw);
    } catch {
      return respond(400);
    }
    if (!event || typeof event !== "object" || Array.isArray(event)) return respond(400);
    if ((event.bot_event ?? event.event) !== "transcription.processed") return respond(204);
    if (typeof event.bot_id !== "string" || !event.bot_id.trim()) return respond(400);
    const ts = Date.parse(event.timestamp);
    if (!Number.isFinite(ts)) return respond(400);
    // MeetStream's last automatic retry is roughly 2h40m after the original timestamp.
    const age = Date.now() - ts;
    if (age > 3 * 60 * 60 * 1000 || age < -5 * 60 * 1000) return respond(401);

    // A bot can have multiple transcription runs. A dashboard resend strips the
    // original identity and changes its timestamp, so it cannot identify a run.
    if (!event.transcript_id && !event.event_id && !event.bot_event && "status" in event) {
      return this.http.respond({
        status: 422,
        body: "This dashboard resend has no event or transcript ID. Run Get Meeting Summary with the transcript ID.",
      });
    }
    const id = event.transcript_id
      ? digest(JSON.stringify([
        event.bot_id,
        event.transcript_id,
      ])).toString("hex")
      : event.event_id || digest(bodyRaw).toString("hex");
    this.$emit(event, {
      id,
      summary: `Transcript ready for bot ${event.bot_id}`,
      ts,
    });
    return respond(204);
  },
};
