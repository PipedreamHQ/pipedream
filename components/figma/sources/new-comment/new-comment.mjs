// # Scopes (INTC-482). App-level scope data is in components/figma/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   webhook:
//     create:
//       call: POST /v2/webhooks (event FILE_COMMENT, team ID from the account or a prop)
//       requires: [["webhooks:write"]]
//     delete:
//       call: DELETE /v2/webhooks/{id} (on deactivate)
//       requires: [["webhooks:write"]]
//   confidence: inferred
//   notes: Create returned 403 "Invalid scope" with only current_user:read, file_comments:read or file_comments:write, and returned 400 "Upgrade to professional team to enable webhooks" with webhooks:write, so the scope is accepted but no webhook was ever created on the test team (a paid plan is needed; the source itself says an Organization plan or higher). Delete was run against a made-up ID and returned 403 "Permission denied" (not "Invalid scope"), so it was not confirmed. The source needs no other scope to run; it reads no data on the event path. The webhook list (webhooks:read) is not called.
//   docs: ["https://developers.figma.com/docs/rest-api/webhooks-endpoints/"]

import { ConfigurationError } from "@pipedream/platform";
import { v4 as uuid } from "uuid";
import common from "../../common/common.mjs";

export default {
  ...common,
  key: "figma-new-comment",
  name: "New Comment (Instant)",
  description: "Emit new event when someone comments on a file",
  version: "0.0.5",
  type: "source",
  dedupe: "unique",
  props: {
    alert: {
      type: "alert",
      alertType: "info",
      content: "A Figma Organization Plan or higher is required to use webhooks. See Figma's [pricing page](https://www.figma.com/pricing) for more details.",
    },
    ...common.props,
    http: "$.interface.http",
    db: "$.service.db",
  },
  hooks: {
    async activate() {
      try {
        const passcode = uuid();
        this.setPasscode(passcode);

        const hookId = await this.figmaApp.createHook(
          "FILE_COMMENT",
          this.getTeamId(),
          this.http.endpoint,
          passcode,
        );

        this.setHookId(hookId);
      } catch (error) {
        if (error.response.status === 400) {
          throw new ConfigurationError("A Figma Organization Plan or higher is required to use webhooks. See Figma's [pricing page](https://www.figma.com/pricing) for more details.");
        }
        throw error;
      }
    },
    async deactivate() {
      await this.figmaApp.deleteHook(this.getHookId());
    },
  },
  methods: {
    ...common.methods,
    getHookId() {
      return this.db.get("hookId");
    },
    setHookId(hookId) {
      this.db.set("hookId", hookId);
    },
    getPasscode() {
      return this.db.get("passcode");
    },
    setPasscode(passcode) {
      this.db.set("passcode", passcode);
    },
  },
  async run(event) {
    this.http.respond({
      status: 200,
    });

    if (event.body.passcode === this.getPasscode()) {
      this.$emit(event.body, {
        summary: `New comment on a file (${event.body.comment_id})`,
        id: event.body.comment_id,
        ts: event.body.timestamp,
      });
    }
  },
};
