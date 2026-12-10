import postsyncer from "../../postsyncer.app.mjs";

export default {
  key: "postsyncer-get-analytics-summary",
  name: "Get Analytics Summary",
  description: "Gets aggregated engagement analytics across your PostSyncer workspaces. [See the documentation](https://postsyncer.com/docs/api-reference/analytics/get-analytics-summary).",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    postsyncer,
    startDate: {
      type: "string",
      label: "Start Date (YYYY-MM-DD)",
      description: "Optional inclusive start date for published posts.",
      optional: true,
    },
    endDate: {
      type: "string",
      label: "End Date (YYYY-MM-DD)",
      description: "Optional inclusive end date for published posts.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.postsyncer.getAnalyticsSummary({
      $,
      params: {
        start_date: this.startDate,
        end_date: this.endDate,
      },
    });
    $.export("$summary", "Retrieved PostSyncer analytics summary");
    return response;
  },
};
