import didww from "../../didww.app.mjs";

export default {
  key: "didww-list-dids",
  name: "List DIDs",
  description: "List the phone numbers (DIDs) on your DIDWW account. [See the documentation](https://doc.didww.com/api3/2026-11-19/inventory-resources/did/get-dids.html)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    didww,
    number: {
      type: "string",
      label: "Number",
      description: "Only return the DID with this number, in E.164 format without `+`, e.g. `4930123456`.",
      optional: true,
    },
    terminated: {
      type: "boolean",
      label: "Terminated",
      description: "Only return terminated (`true`) or active (`false`) DIDs.",
      optional: true,
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "The maximum number of DIDs to return.",
      optional: true,
      default: 100,
      min: 1,
    },
  },
  async run({ $ }) {
    const params = {
      sort: "-created_at",
    };
    if (this.number) {
      params["filter[number]"] = this.number.replace(/^\+/, "");
    }
    if (this.terminated !== undefined) {
      params["filter[terminated]"] = this.terminated;
    }

    const dids = [];
    const items = this.didww.paginate({
      fn: (opts) => this.didww.listDids({
        $,
        ...opts,
      }),
      params,
      max: this.maxResults,
    });
    for await (const item of items) {
      dids.push(this.didww.flatten(item));
    }

    $.export("$summary", `Found ${dids.length} DID${dids.length === 1
      ? ""
      : "s"}`);
    return dids;
  },
};
