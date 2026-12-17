import app from "../../proxy_monster.app.mjs";

export default {
  key: "proxy_monster-get-service-usage",
  name: "Get Service Usage",
  description: "Get the remaining traffic or time and the consumption of one proxy.monster service. Useful to alert before a residential balance runs out. [See the documentation](https://github.com/proxy-monster/docs/blob/main/docs/api-reference/usage.md)",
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
  },
  async run({ $ }) {
    const response = await this.app.getServiceUsage({
      $,
      serviceId: this.serviceId,
    });
    $.export("$summary", `Retrieved usage of service ${this.serviceId}`);
    return response;
  },
};
