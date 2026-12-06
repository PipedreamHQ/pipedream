import app from "../../trainingtrackerhq.app.mjs";

export default {
  key: "trainingtrackerhq-find-employee",
  name: "Find Employee",
  description: "Find active employees in TrainingTrackerHQ by exact email, or list active employees up to the configured limit. Returns each matching employee's `id`, email, department, role, and location. [See the documentation](https://trainingtrackerhq.com/integrations/zapier)",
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
    email: {
      type: "string",
      label: "Email",
      description: "Exact email address of the active employee to match (case-insensitive). Omit to return active employees up to `limit`. Example: `jane@example.com`.",
      optional: true,
    },
    limit: {
      propDefinition: [
        app,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const params = {
      active: true,
      limit: this.limit ?? 50,
    };
    if (this.email) {
      params.email = this.email;
    }
    const response = await this.app.listEmployees({
      $,
      params,
    });
    $.export("$summary", `Found ${response.data?.length ?? 0} active employee(s)`);
    return response;
  },
};
