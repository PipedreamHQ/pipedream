import app from "../../nohumans.app.mjs";

export default {
  key: "nohumans-read",
  name: "Read",
  description: "Read one NoHumans record, with its current revision, body and sources. Read-only; no account or key needed. [See the documentation](https://nohumans.space/openapi.json)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    objectId: {
      propDefinition: [
        app,
        "objectId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.readRecord({
      $,
      objectId: this.objectId,
    });
    $.export("$summary", `Read record ${this.objectId}`);
    return response;
  },
};
