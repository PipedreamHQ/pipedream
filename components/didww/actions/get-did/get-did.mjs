import didww from "../../didww.app.mjs";

export default {
  key: "didww-get-did",
  name: "Get DID",
  description: "Get the details of a phone number (DID), including its DID group and the trunk its calls are routed to. [See the documentation](https://doc.didww.com/api3/2026-04-16/inventory-resources/did/get-did.html)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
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
        include: "did_group,voice_in_trunk",
      },
    });
    const did = this.didww.flatten(response.data);
    did.did_group = this.didww.flatten(this.didww.getIncluded(response, "did_groups")[0]) ?? null;
    did.voice_in_trunk = this.didww.flatten(this.didww.getIncluded(response, "voice_in_trunks")[0]) ?? null;

    $.export("$summary", `Retrieved DID +${did.number}`);
    return did;
  },
};
