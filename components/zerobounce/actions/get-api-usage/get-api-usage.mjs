import zerobounce from "../../zerobounce.app.mjs";

export default {
  key: "zerobounce-get-api-usage",
  name: "Get API Usage",
  description: "Returns how many validations your account ran in a date range, counted by status and sub-status. [See the documentation](https://www.zerobounce.net/docs/email-validation-api-quickstart/v2-get-api-usage)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    zerobounce,
    startDate: {
      type: "string",
      label: "Start Date",
      description: "The first day of the period, in `YYYY-MM-DD` format",
    },
    endDate: {
      type: "string",
      label: "End Date",
      description: "The last day of the period, in `YYYY-MM-DD` format",
    },
  },
  async run({ $ }) {
    const response = await this.zerobounce.getApiUsage({
      $,
      params: {
        start_date: this.startDate,
        end_date: this.endDate,
      },
    });
    $.export("$summary", `${response.total} validations from ${this.startDate} to ${this.endDate}`);
    return response;
  },
};
