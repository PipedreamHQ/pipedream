import crypto from "crypto";
import postsyncer from "../../postsyncer.app.mjs";
import { WEBHOOK_EVENTS } from "../../common/constants.mjs";

const SECRET_PREFIX = "whsec_";
const TOLERANCE_SECONDS = 5 * 60;

export default {
  key: "postsyncer-new-event-instant",
  name: "New Event (Instant)",
  description: "Emit new event when PostSyncer delivers a selected webhook event (verified with Standard Webhooks HMAC-SHA256). [See the documentation](https://postsyncer.com/docs/webhooks/events).",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    postsyncer,
    db: "$.service.db",
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
    workspaceId: {
      propDefinition: [
        postsyncer,
        "workspaceId",
      ],
    },
    events: {
      type: "string[]",
      label: "Events",
      description: "Select one or more PostSyncer webhook events to listen for (e.g. `[\"post.published\", \"post.failed\"]`).",
      options: WEBHOOK_EVENTS,
    },
  },
  hooks: {
    async activate() {
      const response = await this.postsyncer.createWebhook({
        data: {
          workspace_id: Number(this.workspaceId),
          name: "Pipedream Workflow",
          url: this.http.endpoint,
          events: this.events,
        },
      });
      if (!response?.id || !response?.secret) {
        throw new Error("PostSyncer did not return a webhook ID and signing secret.");
      }
      this._setWebhookId(response.id);
      this._setSecret(response.secret);
    },
    async deactivate() {
      const webhookId = this._getWebhookId();
      if (webhookId) {
        await this.postsyncer.deleteWebhook({
          webhookId,
        });
      }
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
    _header(headers, name) {
      for (const [
        key,
        value,
      ] of Object.entries(headers || {})) {
        if (key.toLowerCase() === name) {
          return Array.isArray(value)
            ? String(value[0])
            : String(value);
        }
      }
      return null;
    },
    _verifySignature(headers, rawBody) {
      const secret = this._getSecret();
      if (!secret) {
        return false;
      }
      const id = this._header(headers, "webhook-id");
      const timestamp = this._header(headers, "webhook-timestamp");
      const signatures = this._header(headers, "webhook-signature");
      if (!id || !timestamp || !signatures) {
        return false;
      }

      const sentAt = Number(timestamp);
      if (!Number.isFinite(sentAt) || Math.abs(Date.now() / 1000 - sentAt) > TOLERANCE_SECONDS) {
        return false;
      }

      const key = Buffer.from(
        secret.startsWith(SECRET_PREFIX)
          ? secret.slice(SECRET_PREFIX.length)
          : secret,
        "base64",
      );
      const expected = crypto
        .createHmac("sha256", key)
        .update(`${id}.${timestamp}.${rawBody}`)
        .digest();

      return signatures.split(" ").some((entry) => {
        const [
          version,
          value,
        ] = entry.split(",");
        if (version !== "v1" || !value) {
          return false;
        }
        const given = Buffer.from(value, "base64");
        return given.length === expected.length && crypto.timingSafeEqual(given, expected);
      });
    },
    generateMeta(body) {
      return {
        id: body.id || `${body.type}-${Date.now()}`,
        summary: `PostSyncer event: ${body.type || "unknown"}`,
        ts: body.timestamp
          ? Date.parse(body.timestamp)
          : Date.now(),
      };
    },
  },
  async run(event) {
    const {
      headers,
      body,
      bodyRaw,
    } = event;

    const rawBody = typeof bodyRaw === "string"
      ? bodyRaw
      : JSON.stringify(body ?? {});

    if (!this._verifySignature(headers, rawBody)) {
      this.http.respond({
        status: 401,
        body: {
          error: "Invalid webhook signature",
        },
      });
      return;
    }

    this.http.respond({
      status: 200,
      body: {
        received: true,
      },
    });

    this.$emit(body, this.generateMeta(body));
  },
};
