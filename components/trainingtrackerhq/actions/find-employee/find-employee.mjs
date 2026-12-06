import app from "../../trainingtrackerhq.app.mjs";

export default {
  key: "trainingtrackerhq-find-employee",
  name: "Find Employee",
  description: "Search employees in TrainingTrackerHQ by email, name, or status. [See the documentation](https://trainingtrackerhq.com/integrations/zapier)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    app,
    email: {
      type: "string",
      label: "Email",
      description: "Exact employee email address to match.",
      optional: true,
    },
    query: {
      type: "string",
      label: "Search Query",
      description: "Name, email, or employee number search string.",
      optional: true,
    },
    status: {
      type: "string",
      label: "Status",
      description: "Filter employees by status.",
      options: [
        "active",
        "inactive",
        "all",
      ],
      default: "active",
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
      status: this.status ?? "active",
      limit: this.limit ?? 25,
    };
    if (this.email) {
      params.email = this.email;
    }
    if (this.query) {
      params.query = this.query;
    }
    const response = await this.app.listEmployees({
      $,
      params,
    });
    $.export("$summary", `Found ${response.data?.length ?? 0} employee(s)`);
    return response;
  },
};
