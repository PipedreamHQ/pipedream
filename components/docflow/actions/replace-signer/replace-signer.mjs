import { ConfigurationError } from "@pipedream/platform";
import app from "../../docflow.app.mjs";

export default {
  key: "docflow-replace-signer",
  name: "Replace Signer",
  description: "Replace a participant who has not acted yet; the old link stops working and a fresh signing link is returned. Append `#k=<document_key>` from the original send before sharing it. [See the documentation](https://getdocflow.eu/#/api)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    app,
    processId: {
      propDefinition: [
        app,
        "processId",
      ],
    },
    position: {
      propDefinition: [
        app,
        "position",
      ],
    },
    name: {
      type: "string",
      label: "New Participant Name",
    },
    email: {
      type: "string",
      label: "New Email",
      description: "Provide email or phone.",
      optional: true,
    },
    phone: {
      type: "string",
      label: "New Phone",
      description: "International format, e.g. `+12145550123`. Provide email or phone.",
      optional: true,
    },
    role: {
      type: "string",
      label: "Role",
      options: [
        "signer",
        "approver",
        "copy",
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    if (!this.email && !this.phone) {
      throw new ConfigurationError("Provide email or phone for the new participant");
    }
    const data = {
      position: this.position,
      name: this.name,
    };
    if (this.email) data.email = this.email;
    if (this.phone) data.phone = this.phone;
    if (this.role) data.role = this.role;
    const response = await this.app.replaceSigner($, this.processId, data);
    $.export("$summary", `Replaced participant ${this.position} on ${this.processId}`);
    return response;
  },
};
