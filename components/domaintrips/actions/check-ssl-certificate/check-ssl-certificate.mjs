import domaintrips from "../../domaintrips.app.mjs";

export default {
  key: "domaintrips-check-ssl-certificate",
  name: "Check SSL Certificate",
  description: "Audit a server's TLS setup: protocol versions, cipher suites, certificate chain and trust, expiry, OCSP stapling and HSTS, graded A+ to F with findings and fixes. [See the documentation](https://domaintrips.com/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    domaintrips,
    host: {
      propDefinition: [
        domaintrips,
        "host",
      ],
    },
    port: {
      type: "integer",
      label: "Port",
      description: "The TCP port to check. E.g. `443`",
      default: 443,
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.domaintrips.runTool({
      $,
      tool: "ssl-checker",
      data: {
        host: this.host,
        port: this.port,
      },
    });
    const grade = response.data?.grade;
    $.export("$summary", grade
      ? `Successfully checked \`${this.host}\`: grade ${grade}`
      : `Successfully checked \`${this.host}\``);
    return response;
  },
};
