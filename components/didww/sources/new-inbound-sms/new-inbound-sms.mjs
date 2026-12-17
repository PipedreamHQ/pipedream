import { createHash } from "crypto";
import didww from "../../didww.app.mjs";
import {
  getIncluded, parseBody,
} from "../../common/utils.mjs";

const BODY_TEMPLATE = "{\"id\":\"{SMS_UUID}\",\"from\":\"{SMS_SRC_ADDR}\",\"to\":\"{SMS_DST_ADDR}\",\"text\":\"{SMS_TEXT}\",\"time\":\"{SMS_TIME}\"}";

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
      description: "The DID IDs (not phone numbers) whose inbound SMS this source receives, e.g. `[\"7c9e6679-7425-40de-944b-e07fc1f90ae7\"]`. Use the `id` of each DID returned by **List DIDs**. Their SMS routing is replaced while the source exists and restored when it is deleted. Their DID groups must support inbound SMS, and a number can be managed by only one source at a time.",
      optional: true,
    },
  },
  hooks: {
    async activate() {
      // A previous deactivation may have left routes or the trunk behind.
      if (!await this.cleanUpRouting()) {
        throw new Error("The SMS routing set up earlier by this source could not be fully restored (see the logs). Fix the numbers or the trunk in the DIDWW panel, then try again.");
      }
      // A number listed twice would otherwise save this source's own trunk
      // as the route to restore on the second pass.
      const didIds = [
        ...new Set(this.didIds ?? []),
      ];
      if (!didIds.length) {
        return;
      }
      await this.checkNoOtherSource(didIds);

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
      try {
        for (const didId of didIds) {
          // Check again on the same read that is saved: another source may have
          // routed the number to itself since the check above.
          const {
            route, trunk,
          } = await this.getSmsRoute(didId);
          const otherSource = this.describeOtherSource(didId, trunk);
          if (otherSource) {
            throw new Error(`This number was just routed to another Pipedream source: ${otherSource}. Nothing was changed; remove it from that source's **Numbers** first.`);
          }
          previousRoutes[didId] = route;
          this.db.set("previousRoutes", previousRoutes);
          await this.didww.setDidSmsTrunk({
            didId,
            smsTrunkId,
          });
        }
      } catch (error) {
        // Undo the numbers routed so far and delete the trunk, then report.
        await this.cleanUpRouting();
        throw error;
      }
    },
    async deactivate() {
      // Report incomplete cleanup to the caller. The saved state is kept, so a
      // later activation of this source retries it.
      if (!await this.cleanUpRouting()) {
        throw new Error("Could not fully restore the SMS routing of the numbers this source changed (see the logs). Their previous routes are kept; fix them in the DIDWW panel if the source is being deleted.");
      }
    },
  },
  methods: {
    /**
     * Returns the DID's current SMS route as `{ type, id }` (or `null`), and the
     * routed SMS trunk's resource when the route is a trunk.
     */
    async getSmsRoute(didId) {
      const response = await this.didww.getDid({
        didId,
        params: {
          include: "sms_trunk,sms_trunk_group",
        },
      });
      const relationships = response.data.relationships ?? {};
      const route = relationships.sms_trunk?.data
        ?? relationships.sms_trunk_group?.data
        ?? null;
      const trunk = route?.type === "sms_trunks"
        ? getIncluded(response, "sms_trunks").find(({ id }) => id === route.id)
        : undefined;
      return {
        route: route && {
          type: route.type,
          id: route.id,
        },
        trunk,
      };
    },
    /**
     * Refuses numbers that another Pipedream source already routes to itself.
     * Taking them over would make this source save that source's temporary
     * trunk as the route to restore.
     */
    async checkNoOtherSource(didIds) {
      const taken = [];
      for (const didId of didIds) {
        const { trunk } = await this.getSmsRoute(didId);
        const otherSource = this.describeOtherSource(didId, trunk);
        if (otherSource) {
          taken.push(otherSource);
        }
      }
      if (taken.length) {
        throw new Error(`These numbers are already routed to another Pipedream source: ${taken.join(", ")}. Remove them from that source's **Numbers** first, or leave **Numbers** empty here and route them yourself.`);
      }
    },
    /**
     * Describes the DID's SMS trunk when it points at another Pipedream
     * endpoint, otherwise returns `null`.
     */
    describeOtherSource(didId, trunk) {
      const url = trunk?.attributes?.configuration?.attributes?.url;
      let host = "";
      try {
        host = url
          ? new URL(url).hostname
          : "";
      } catch {
        // Not a URL: not a Pipedream endpoint.
      }
      return host.endsWith(".pipedream.net") && url !== this.http.endpoint
        ? `${didId} (SMS trunk "${trunk.attributes.name}")`
        : null;
    },
    /**
     * Restores the SMS routing this source replaced and deletes its trunk.
     * State is cleared step by step, only after each step succeeds, so a later
     * call retries whatever failed. Returns `true` when nothing is left to undo.
     */
    async cleanUpRouting() {
      const smsTrunkId = this.db.get("smsTrunkId");
      if (!smsTrunkId) {
        return true;
      }
      const remaining = {
        ...this.db.get("previousRoutes"),
      };
      for (const [
        didId,
        previous,
      ] of Object.entries(remaining)) {
        try {
          const { route } = await this.getSmsRoute(didId);
          // Numbers re-routed elsewhere in the meantime are left alone.
          if (route?.type === "sms_trunks" && route.id === smsTrunkId) {
            await this.restoreSmsRoute(didId, previous);
          }
          delete remaining[didId];
          this.db.set("previousRoutes", remaining);
        } catch (error) {
          console.log(`Could not restore the SMS routing of DID ${didId}: ${error.message}`);
        }
      }
      if (Object.keys(remaining).length) {
        console.log(`Kept SMS trunk ${smsTrunkId}: ${Object.keys(remaining).length} number(s) still route to it.`);
        return false;
      }
      try {
        await this.didww.deleteSmsTrunk({
          smsTrunkId,
        });
      } catch (error) {
        if (!/\(404\)/.test(error.message)) {
          console.log(`Could not delete SMS trunk ${smsTrunkId}: ${error.message}`);
          return false;
        }
      }
      this.db.set("smsTrunkId", null);
      this.db.set("previousRoutes", null);
      return true;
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
    normalize(payload) {
      // Accept both the body template above and DIDWW's placeholder names.
      // {SMS_UUID} is DIDWW's unique message id. A value still shaped like
      // "{PLACEHOLDER}" was not substituted by DIDWW: ignore it and hash instead.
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
      ...parseBody(event.body),
    });
    if (!sms.from || !sms.to) {
      console.log("Request does not look like a DIDWW inbound SMS. Skipping.");
      return;
    }
    this.$emit(sms, this.generateMeta(sms));
  },
};
