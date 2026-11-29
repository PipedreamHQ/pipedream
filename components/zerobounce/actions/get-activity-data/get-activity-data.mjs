import zerobounce from "../../zerobounce.app.mjs";

export default {
  key: "zerobounce-get-activity-data",
  name: "Get Activity Data",
  description: "Returns whether an email address has been seen active recently (within 30, 60, 90, 180, 365 or 365+ days) and when it was first seen active. [See the documentation](https://www.zerobounce.net/docs/activity-data-api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    zerobounce,
    email: {
      propDefinition: [
        zerobounce,
        "email",
      ],
      description: "The email address to look up",
    },
  },
  async run({ $ }) {
    const response = await this.zerobounce.getActivityData({
      $,
      params: {
        email: this.email,
      },
    });
    $.export("$summary", response.found
      ? `${this.email} was active within ${response.active_in_days} days`
      : `No activity found for ${this.email}`);
    return response;
  },
};
