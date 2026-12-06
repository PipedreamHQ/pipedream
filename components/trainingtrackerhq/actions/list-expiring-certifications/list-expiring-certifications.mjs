import app from "../../trainingtrackerhq.app.mjs";

export default {
  key: "trainingtrackerhq-list-expiring-certifications",
  name: "List Expiring Certifications",
  description: "List approved employee training records expiring within a lead-time window. [See the documentation](https://trainingtrackerhq.com/integrations/zapier)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    app,
    days: {
      propDefinition: [
        app,
        "days",
      ],
    },
    includeExpired: {
      propDefinition: [
        app,
        "includeExpired",
      ],
    },
    limit: {
      propDefinition: [
        app,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.listExpiringCertifications({
      $,
      params: {
        days: this.days ?? 30,
        includeExpired: this.includeExpired
          ? "true"
          : "false",
        limit: this.limit ?? 50,
      },
    });
    $.export("$summary", `Retrieved ${response.data?.length ?? 0} expiring certification(s)`);
    return response;
  },
};
