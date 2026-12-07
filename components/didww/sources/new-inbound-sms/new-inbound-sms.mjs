import { createHash } from "crypto";
import didww from "../../didww.app.mjs";

const BODY_TEMPLATE = "{\"from\":\"{SMS_SRC_ADDR}\",\"to\":\"{SMS_DST_ADDR}\",\"text\":\"{SMS_TEXT}\",\"time\":\"{SMS_TIME}\"}";

export default {
  key: "didww-new-inbound-sms",
  name: "New Inbound SMS (Instant)",
  description: "Emit new event when one of your DIDWW numbers receives an SMS. Select **Numbers** to have this source create an HTTP IN SMS trunk pointing at itself and route those numbers to it; their previous SMS routing is restored when the source is deleted. Or leave **Numbers** empty and route numbers yourself with **Create SMS Trunk (Webhook)** using this source's endpoint URL. [See the documentation](https://doc.didww.com/sms/sms-trunks/technical-data/http-specification.html)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    didww,
    db: "$.service.db",
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
    didIds: {
      propDefinition: [
        didww,
        "didId",
      ],
      type: "string[]",
      label: "Numbers",
      description: "The numbers whose inbound SMS this source receives. Their SMS routing is replaced while the source exists. The DID groups must support inbound SMS.",
      optional: true,
    },
  },
  hooks: {
    async activate() {
      if (!this.didIds?.length) {
        return;
      }
      const host = new URL(this.http.endpoint).hostname.split(".")[0];
      const response = await this.didww.createSmsTrunk({
        data: {
          data: {
            type: "sms_trunks",
            attributes: {
              name: `Pipedream ${host}`,
              configuration: {
                type: "http_in",
                attributes: {
                  url: this.http.endpoint,
                  http_method: "post",
                  body_type: "json",
                  body: BODY_TEMPLATE,
                },
              },
            },
          },
        },
      });
      const smsTrunkId = response.data.id;
      this.db.set("smsTrunkId", smsTrunkId);

      const previousRoutes = {};
      for (const didId of this.didIds) {
        previousRoutes[didId] = await this.getSmsRoute(didId);
        this.db.set("previousRoutes", previousRoutes);
        await this.didww.setDidSmsTrunk({
          didId,
          smsTrunkId,
        });
      }
    },
    async deactivate() {
      const smsTrunkId = this.db.get("smsTrunkId");
      if (!smsTrunkId) {
        return;
      }
      const previousRoutes = this.db.get("previousRoutes") ?? {};
      for (const [
        didId,
        previous,
      ] of Object.entries(previousRoutes)) {
        try {
          const current = await this.getSmsRoute(didId);
          // Leave numbers alone that were re-routed elsewhere in the meantime.
          if (current?.type === "sms_trunks" && current.id === smsTrunkId) {
            await this.restoreSmsRoute(didId, previous);
          }
        } catch (error) {
          console.log(`Could not restore the SMS routing of DID ${didId}: ${error.message}`);
        }
      }
      try {
        await this.didww.deleteSmsTrunk({
          smsTrunkId,
        });
      } catch (error) {
        console.log(`Could not delete SMS trunk ${smsTrunkId}: ${error.message}`);
      }
      this.db.set("smsTrunkId", null);
      this.db.set("previousRoutes", null);
    },
  },
  methods: {
    /**
     * Returns the DID's current SMS route as `{ type, id }`, or `null`.
     */
    async getSmsRoute(didId) {
      const { data } = await this.didww.getDid({
        didId,
        params: {
          include: "sms_trunk,sms_trunk_group",
        },
      });
      return data.relationships?.sms_trunk?.data
        ?? data.relationships?.sms_trunk_group?.data
        ?? null;
    },
    restoreSmsRoute(didId, previous) {
      if (previous?.type === "sms_trunk_groups") {
        return this.didww.updateDid({
          didId,
          data: {
            data: {
              id: didId,
              type: "dids",
              relationships: {
                sms_trunk_group: {
                  data: {
                    type: "sms_trunk_groups",
                    id: previous.id,
                  },
                },
              },
            },
          },
        });
      }
      return this.didww.setDidSmsTrunk({
        didId,
        smsTrunkId: previous?.id ?? null,
      });
    },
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
      // Accept both the body template above and DIDWW's placeholder names.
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
