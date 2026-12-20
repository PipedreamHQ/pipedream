import nexapilot from "../../nexapilot.app.mjs";

export default {
  key: "nexapilot-list-customers",
  name: "List Customers",
  description: "List customer contacts in your NexaPilot workspace. [See the documentation](https://nexapilot.xyz/developers)",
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
    const response = await this.nexapilot.listCustomers({
      $,
      params: {
        limit: this.limit,
        offset: this.offset,
      },
    });

    const count = response?.data?.length ?? 0;
    $.export("$summary", `Retrieved ${count} customer${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
