import didww from "../../didww.app.mjs";
import { flatten } from "../../common/utils.mjs";

export default {
  key: "didww-assign-did-to-sms-trunk",
  name: "Assign DID to SMS Trunk",
  description: "Route a phone number's inbound SMS to an SMS trunk. This replaces the DID's current SMS routing. The DID group must support inbound SMS. [See the documentation](https://doc.didww.com/api3/2026-11-19/inventory-resources/did/update-did.html)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    didww,
    didId: {
      propDefinition: [
        didww,
        "didId",
      ],
    },
    smsTrunkId: {
      propDefinition: [
        didww,
        "smsTrunkId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.didww.setDidSmsTrunk({
      $,
      didId: this.didId,
      smsTrunkId: this.smsTrunkId,
    });
    const did = flatten(response.data);
    $.export("$summary", `Routed SMS for +${did.number} to SMS trunk ${this.smsTrunkId}`);
    return did;
  },
};
