import wayvz from "../../wayvz.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "wayvz-new-delivery-report-instant",
  name: "New Delivery Report (Instant)",
  description: "Emit new event when a message reaches a final status (delivered, undeliverable, rejected or expired). Put this source's endpoint URL in the Delivery Webhook URL of **Send SMS**. [See the documentation](https://api.wayvzgroup.com/docs)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    wayvz,
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
    webhookSecret: {
      type: "string",
      label: "Webhook Secret",
      description: "The webhook secret WAYVZ issued with your API key. When set, every request is checked against the `X-Wayvz-Signature` header and unsigned or wrong requests are refused. For example `example-webhook-secret` (use your own).",
      secret: true,
      optional: true,
    },
  },
  methods: {
    generateMeta(result) {
      const id = result.wayvzMessageId || result.messageId;
      const status = result.status?.groupName || "UNKNOWN";
      const ts = Date.parse(result.doneAt || result.sentAt) || Date.now();
      return {
        id: utils.eventId(id, result.status?.id ?? status),
        summary: `Message ${result.messageId || id} to ${result.to || "recipient"}: ${status}`,
        ts,
      };
    },
  },
  async run(event) {
    const {
      headers = {}, body, bodyRaw,
    } = event;

    if (this.webhookSecret) {
      const check = utils.verifySignature({
        rawBody: bodyRaw ?? (typeof body === "string"
          ? body
          : JSON.stringify(body)),
        header: headers["x-wayvz-signature"],
        secret: this.webhookSecret,
      });
      if (!check.ok) {
        console.log(`Refused delivery report: ${check.reason}`);
        this.http.respond({
          status: 401,
          body: {
            error: check.reason,
          },
        });
        return;
      }
    }

    this.http.respond({
      status: 200,
    });

    let payload = body;
    if (typeof payload === "string") {
      try {
        payload = JSON.parse(payload);
      } catch {
        payload = {};
      }
    }

    const results = Array.isArray(payload?.results)
      ? payload.results
      : [];
    for (const result of results) {
      this.$emit(result, this.generateMeta(result));
    }
  },
};
