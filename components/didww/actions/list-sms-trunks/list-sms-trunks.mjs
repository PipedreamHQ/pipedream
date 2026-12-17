import didww from "../../didww.app.mjs";
import {
  INBOUND_SMS_TRUNK_TYPES, flattenTrunk, paginate,
} from "../../common/utils.mjs";

export default {
  key: "didww-list-sms-trunks",
  name: "List SMS Trunks",
  description: "List the SMS trunks on your DIDWW account, with the `id` to pass to **Assign DID to SMS Trunk**. [See the documentation](https://doc.didww.com/api3/2026-11-19/inventory-resources/sms-trunks/get-sms-trunks.html)",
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
      description: "Only return the trunk with exactly this name, e.g. `CRM webhook`.",
      optional: true,
    },
    inboundOnly: {
      type: "boolean",
      label: "Inbound Only",
      description: "Only return trunks that receive inbound SMS (`http_in`, `sms_to_email`, `smpp_esme`, `smpp_smsc`), the ones a DID can be routed to. Passwords in the configuration are masked.",
      default: true,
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
    if (this.inboundOnly) {
      params["filter[configuration.type]"] = INBOUND_SMS_TRUNK_TYPES.join(",");
    }

    const trunks = [];
    const items = paginate({
      fn: (opts) => this.didww.listSmsTrunks({
        $,
        ...opts,
      }),
      params,
      max: this.maxResults,
    });
    for await (const item of items) {
      trunks.push(flattenTrunk(item));
    }

    $.export("$summary", `Found ${trunks.length} SMS trunk${trunks.length === 1
      ? ""
      : "s"}`);
    return trunks;
  },
};
