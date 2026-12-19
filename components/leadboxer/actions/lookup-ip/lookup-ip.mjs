import leadboxer from "../../leadboxer.app.mjs";
import { lookupOrNotFound } from "../../common/utils.mjs";

export default {
  key: "leadboxer-lookup-ip",
  name: "Lookup IP Address",
  description: "Identify the company behind an IPv4 or IPv6 address: organization, domain, ISP, usage type and location. Costs 20 credits per request. [See the documentation](https://developers.leadboxer.com/reference/lookupip)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    leadboxer,
    ip: {
      type: "string",
      label: "IP Address",
      description: "The IPv4 or IPv6 address to look up, e.g. `193.8.9.0`",
    },
  },
  async run({ $ }) {
    const {
      found, data,
    } = await lookupOrNotFound(() => this.leadboxer.lookupIp({
      $,
      params: {
        ip: this.ip,
      },
    }));
    $.export("$summary", found
      ? `Successfully looked up IP address ${this.ip}`
      : `No company found for IP address ${this.ip}`);
    return data;
  },
};
