import domaintrips from "../../domaintrips.app.mjs";

export default {
  key: "domaintrips-check-security-headers",
  name: "Check Security Headers",
  description: "Grade a website's HTTP security headers (CSP, HSTS, framing, referrer and more) from A+ to F, with a score breakdown and the fix for each finding. [See the documentation](https://domaintrips.com/docs)",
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
    url: {
      propDefinition: [
        domaintrips,
        "url",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.domaintrips.runTool({
      $,
      tool: "security-headers",
      data: {
        url: this.url,
      },
    });
    const grade = response.data?.grade;
    $.export("$summary", grade
      ? `Successfully checked \`${this.url}\`: grade ${grade}`
      : `Successfully checked \`${this.url}\``);
    return response;
  },
};
