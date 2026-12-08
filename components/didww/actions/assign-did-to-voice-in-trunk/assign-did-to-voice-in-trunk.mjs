import didww from "../../didww.app.mjs";
import { flatten } from "../../common/utils.mjs";

export default {
  key: "didww-assign-did-to-voice-in-trunk",
  name: "Assign DID to Voice IN Trunk",
  description: "Route a phone number's inbound calls to a Voice IN trunk. This replaces the DID's current call routing. [See the documentation](https://doc.didww.com/api3/2026-11-19/inventory-resources/did/update-did.html)",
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
    voiceInTrunkId: {
      propDefinition: [
        didww,
        "voiceInTrunkId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.didww.updateDid({
      $,
      didId: this.didId,
      data: {
        data: {
          id: this.didId,
          type: "dids",
          relationships: {
            voice_in_trunk: {
              data: {
                type: "voice_in_trunks",
                id: this.voiceInTrunkId,
              },
            },
          },
        },
      },
    });
    const did = flatten(response.data);
    $.export("$summary", `Routed +${did.number} to trunk ${this.voiceInTrunkId}`);
    return did;
  },
};
