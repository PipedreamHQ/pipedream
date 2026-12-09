import didww from "../../didww.app.mjs";
import {
  flatten, flattenTrunk, getIncluded,
} from "../../common/utils.mjs";

export default {
  key: "didww-get-did",
  name: "Get DID",
  description: "Get the details of a phone number (DID), including its DID group and the trunks its calls and SMS are routed to (trunk passwords are masked). [See the documentation](https://doc.didww.com/api3/2026-11-19/inventory-resources/did/get-did.html)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
  },
  async run({ $ }) {
    const response = await this.didww.getDid({
      $,
      didId: this.didId,
      params: {
        include: "did_group,voice_in_trunk,sms_trunk,sms_trunk_group",
      },
    });
    const did = flatten(response.data);
    did.did_group = flatten(getIncluded(response, "did_groups")[0]) ?? null;
    did.voice_in_trunk = flattenTrunk(getIncluded(response, "voice_in_trunks")[0]) ?? null;
    did.sms_trunk = flattenTrunk(getIncluded(response, "sms_trunks")[0]) ?? null;
    did.sms_trunk_group = flatten(getIncluded(response, "sms_trunk_groups")[0]) ?? null;

    $.export("$summary", `Retrieved DID +${did.number}`);
    return did;
  },
};
