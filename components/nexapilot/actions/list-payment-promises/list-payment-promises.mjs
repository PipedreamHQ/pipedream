import nexapilot from "../../nexapilot.app.mjs";

export default {
  key: "nexapilot-list-payment-promises",
  name: "List Payment Promises",
  description: "Retrieve customer payment commitments including promised dates, amounts, and pending, fulfilled, or broken status. [See the documentation](https://nexapilot.xyz/developers)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    nexapilot,
    limit: {
      propDefinition: [
        nexapilot,
        "limit",
      ],
    },
    offset: {
      propDefinition: [
        nexapilot,
        "offset",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.nexapilot.listPaymentPromises({
      $,
      params: {
        limit: this.limit,
        offset: this.offset,
      },
    });

    const count = response?.data?.length ?? 0;
    $.export("$summary", `Retrieved ${count} payment promise${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
