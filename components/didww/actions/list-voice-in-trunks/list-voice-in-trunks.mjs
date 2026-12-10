import didww from "../../didww.app.mjs";
import {
  flattenTrunk, paginate,
} from "../../common/utils.mjs";

export default {
  key: "didww-list-voice-in-trunks",
  name: "List Voice IN Trunks",
  description: "List the Voice IN trunks on your DIDWW account (SIP and PSTN), with the `id` to pass to **Assign DID to Voice IN Trunk**. SIP passwords are masked. [See the documentation](https://doc.didww.com/api3/2026-11-19/inventory-resources/voice-in-trunks/get-voice-in-trunks.html)",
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
    name: {
      type: "string",
      label: "Name",
      description: "Only return the trunk with exactly this name, e.g. `LiveKit inbound`.",
      optional: true,
    },
    maxResults: {
      propDefinition: [
        didww,
        "maxResults",
      ],
      default: 100,
    },
  },
  async run({ $ }) {
    const params = {
      sort: "name",
    };
    if (this.name) {
      params["filter[name]"] = this.name;
    }

    const trunks = [];
    const items = paginate({
      fn: (opts) => this.didww.listVoiceInTrunks({
        $,
        ...opts,
      }),
      params,
      max: this.maxResults,
    });
    for await (const item of items) {
      trunks.push(flattenTrunk(item));
    }

    $.export("$summary", `Found ${trunks.length} Voice IN trunk${trunks.length === 1
      ? ""
      : "s"}`);
    return trunks;
  },
};
