import bulko from "../../bulko.app.mjs";

export default {
  key: "bulko-list-smtp-accesses",
  name: "List SMTP Accesses",
  description: "List your SMTP relay logins with their limits and usage. [See the documentation](https://bulko.io/api/v1/openapi.yaml)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    bulko,
  },
  async run({ $ }) {
    const { items = [] } = await this.bulko.listSmtpAccesses({
      $,
    });
    $.export("$summary", `Retrieved ${items.length} SMTP ${items.length === 1
      ? "access"
      : "accesses"}`);
    return items;
  },
};
