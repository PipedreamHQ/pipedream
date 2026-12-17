import app from "../../proxy_monster.app.mjs";
import constants from "../../common/constants.mjs";

export default {
  key: "proxy_monster-generate-proxies",
  name: "Generate Proxies",
  description: "Generate ready-to-use proxy lines for an active proxy.monster service. Gateway products (residential, unlimited, rotating datacenter, IPv6) accept country / state / city targeting and rotating or sticky sessions; dedicated IPs (ISP, datacenter) return their own list. Returns `lines` (array of strings such as `host:port:user:pass`) and `warnings`. The lines contain the proxy password: treat them as secrets. [See the documentation](https://github.com/proxy-monster/docs/blob/main/docs/api-reference/services.md)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    app,
    serviceId: {
      propDefinition: [
        app,
        "serviceId",
      ],
    },
    format: {
      type: "string",
      label: "Format",
      description: "Format of each line",
      options: constants.FORMATS,
      default: "host_port_user_pass",
      optional: true,
    },
    protocol: {
      type: "string",
      label: "Protocol",
      description: "`https` means TLS to the proxy itself (residential)",
      options: [
        "http",
        "https",
        "socks5",
      ],
      default: "http",
      optional: true,
    },
    quantity: {
      type: "integer",
      label: "Number of Lines",
      description: "Gateway products: number of lines (sticky sessions get one session per line)",
      min: 1,
      max: 10000,
      optional: true,
    },
    country: {
      type: "string",
      label: "Country",
      description: "ISO 3166-1 alpha-2 code, e.g. `US`",
      optional: true,
    },
    state: {
      type: "string",
      label: "State",
      description: "State by name, e.g. `california`",
      optional: true,
    },
    city: {
      type: "string",
      label: "City",
      description: "City by name, e.g. `new york`",
      optional: true,
    },
    session: {
      type: "string",
      label: "Session",
      description: "`rotating` = new IP per request; `sticky` = keep the IP for `sessionMinutes`",
      options: [
        "rotating",
        "sticky",
      ],
      optional: true,
    },
    sessionMinutes: {
      type: "integer",
      label: "Sticky Minutes",
      description: "How long a sticky session keeps its IP (1-1440)",
      min: 1,
      max: 1440,
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.app.getProxyList({
      $,
      serviceId: this.serviceId,
      params: {
        output: "json",
        format: this.format,
        protocol: this.protocol,
        quantity: this.quantity,
        country: this.country,
        state: this.state,
        city: this.city,
        session: this.session,
        session_minutes: this.sessionMinutes,
      },
    });
    $.export("$summary", `Generated ${response.count} proxy line${response.count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
