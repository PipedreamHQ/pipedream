import vpndetection from "../../vpndetection.app.mjs";

export default {
  key: "vpndetection-lookup-ip",
  name: "Lookup IP",
  description: "Check whether an IP address is a VPN, Tor, relay, proxy, hosting or bot address, with its location and ASN. A free key answers the VPN, Tor and relay flags; a paid plan, or a new account's trial, adds the rest and the detail behind each. [See the documentation](https://docs.vpndetection.io/api/lookup/lookupIp)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    vpndetection,
    ip: {
      type: "string",
      label: "IP Address",
      description: "The IPv4 or IPv6 address to check, e.g. `45.83.91.1` or `2001:4860:4860::8888`",
    },
  },
  async run({ $ }) {
    const response = await this.vpndetection.lookupIp({
      $,
      ip: this.ip,
    });
    const kinds = [
      "vpn",
      "tor",
      "relay",
      "hosting",
      "bot",
    ];
    const found = kinds.filter((kind) => response[`is_${kind}`] === true);
    // A flag the plan doesn't answer is left out, which is no negative result.
    const unchecked = kinds.filter((kind) => typeof response[`is_${kind}`] !== "boolean");
    const flags = found.length
      ? found.join(", ")
      : "nothing flagged";
    let note = "";
    if (unchecked.length) {
      note = ` (not checked: ${unchecked.join(", ")})`;
    } else if (response.partial) {
      note = " (partial: the plan leaves some flags out)";
    }
    $.export("$summary", `${response.ip}: ${flags}${note}`);
    return response;
  },
};
