import crypto from "crypto";
import reachium from "../../reachium.app.mjs";
import {
  IGNORABLE_WEBHOOK_DELETE_STATUSES,
  SIGNATURE_TOLERANCE_SECONDS,
} from "../../common/constants.mjs";
import {
  isValidSignature,
  parseArray,
} from "../../common/utils.mjs";

export default {
  props: {
    reachium,
    db: "$.service.db",
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
    campaignIds: {
      propDefinition: [
        reachium,
        "campaignId",
      ],
      type: "string[]",
      label: "Campaign IDs",
      description: "Only emit events for these campaigns, e.g. `[\"3f2b8c1e-9a4d-4e7b-b1c2-5d6e7f8a9b0c\"]`."
        + " Use **List Campaigns** to find campaign IDs (the `id` field). Leave empty to emit events for every campaign."
        + " Events that are not tied to a campaign are always emitted.",
      optional: true,
    },
  },
  methods: {
    _getWebhookId() {
      return this.db.get("webhookId");
    },
    _setWebhookId(webhookId) {
      this.db.set("webhookId", webhookId);
    },
    _getSecret() {
      return this.db.get("secret");
    },
    _setSecret(secret) {
      this.db.set("secret", secret);
    },
    _getIdempotencyKey() {
      return this.db.get("idempotencyKey");
    },
    _setIdempotencyKey(idempotencyKey) {
      this.db.set("idempotencyKey", idempotencyKey);
    },
    _getPendingDeleteIds() {
      return this.db.get("pendingDeleteIds") ?? [];
    },
    _setPendingDeleteIds(webhookIds) {
      this.db.set("pendingDeleteIds", webhookIds);
    },
    /**
     * Deletes the registered webhook endpoint, plus any endpoint an earlier
     * delete could not remove. An ID is forgotten only once Reachium confirms
     * the endpoint is gone (deleted, or 404); otherwise it is kept and retried
     * on the next activate or deactivate. A delete Reachium refuses for a
     * reason a retry right now cannot fix (key revoked, billing blocked, not
     * an Admin key) is logged, not thrown. With `ignoreErrors`, no delete
     * failure is thrown.
     */
    async _deleteWebhook({ ignoreErrors = false } = {}) {
      const currentId = this._getWebhookId();
      const webhookIds = [
        ...new Set([
          ...this._getPendingDeleteIds(),
          currentId,
        ].filter(Boolean)),
      ];
      const pending = [];
      let failure;
      for (const webhookId of webhookIds) {
        try {
          await this.reachium.deleteWebhook({
            webhookId,
          });
        } catch (err) {
          const status = err.response?.status;
          if (status === 404) {
            continue;
          }
          pending.push(webhookId);
          console.log(`Could not delete Reachium webhook endpoint ${webhookId} (status ${status ?? "unknown"}).`
            + " It will be retried the next time this source is enabled or disabled."
            + " You can also delete it in Reachium under Settings → Developer → Webhooks.");
          if (!ignoreErrors && !IGNORABLE_WEBHOOK_DELETE_STATUSES.includes(status)) {
            failure = failure ?? err;
          }
        }
      }
      // IDs another run queued while these deletes were in flight are kept.
      const handled = new Set(webhookIds);
      this._setPendingDeleteIds([
        ...new Set([
          ...pending,
          ...this._getPendingDeleteIds().filter((id) => !handled.has(id)),
        ]),
      ]);
      // Clear the stored registration only if it is still the one handled
      // here; a newer registration made in the meantime keeps its credentials.
      if (this._getWebhookId() === currentId) {
        this._setWebhookId(null);
        this._setSecret(null);
      }
      if (failure) {
        throw failure;
      }
    },
    getEventType() {
      throw new Error("getEventType is not implemented");
    },
    getSummary() {
      throw new Error("getSummary is not implemented");
    },
    generateMeta(body) {
      return {
        id: body.id,
        summary: this.getSummary(body),
        ts: Date.parse(body.created_at) || Date.now(),
      };
    },
  },
  hooks: {
    async activate() {
      // A stale endpoint from an earlier deploy must never block a new one.
      await this._deleteWebhook({
        ignoreErrors: true,
      });
      // The same key is reused if this create is retried, so Reachium replays
      // the first result instead of registering a second endpoint.
      const idempotencyKey = this._getIdempotencyKey() ?? crypto.randomUUID();
      this._setIdempotencyKey(idempotencyKey);
      let data;
      try {
        ({ data } = await this.reachium.createWebhook({
          headers: {
            "Idempotency-Key": idempotencyKey,
          },
          data: {
            url: this.http.endpoint,
            events: [
              this.getEventType(),
            ],
            campaign_filters: parseArray(this.campaignIds),
            description: "Pipedream source",
          },
        }));
      } catch (err) {
        // 409: an earlier attempt under this key never resolved. 422: the key
        // was used with other settings. Reachium never releases either, so the
        // next attempt needs a new key.
        if ([
          409,
          422,
        ].includes(err.response?.status)) {
          this._setIdempotencyKey(null);
        }
        throw err;
      }
      // If another activation stored a registration in the meantime, keep its
      // ID for cleanup instead of overwriting it.
      const existingId = this._getWebhookId();
      if (existingId && existingId !== data.id) {
        this._setPendingDeleteIds([
          ...new Set([
            ...this._getPendingDeleteIds(),
            existingId,
          ]),
        ]);
      }
      this._setWebhookId(data.id);
      this._setSecret(data.secret);
      this._setIdempotencyKey(null);
    },
    async deactivate() {
      this._setIdempotencyKey(null);
      await this._deleteWebhook();
    },
  },
  async run(event) {
    const {
      body, bodyRaw, headers,
    } = event;

    const isValid = isValidSignature({
      header: headers["x-reachium-signature"],
      rawBody: bodyRaw,
      secret: this._getSecret(),
      toleranceSeconds: SIGNATURE_TOLERANCE_SECONDS,
    });
    if (!isValid) {
      this.http.respond({
        status: 401,
      });
      return;
    }

    this.http.respond({
      status: 200,
    });

    // Test pings and any other event type are acknowledged but not emitted.
    if (body?.event !== this.getEventType()) {
      return;
    }

    this.$emit(body, this.generateMeta(body));
  },
};
