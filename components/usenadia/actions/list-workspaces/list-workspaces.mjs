import usenadia from "../../usenadia.app.mjs";

export default {
  key: "usenadia-list-workspaces",
  name: "List Workspaces",
  description: "List the workspaces of your organization, with their channels, time zone and language. [See the documentation](https://usenadia.com/docs/public-api/workspaces#list-the-workspaces)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    usenadia,
  },
  async run({ $ }) {
    const workspaces = await this.usenadia.listWorkspaces({
      $,
    });
    const count = workspaces?.length ?? 0;
    $.export("$summary", `Successfully retrieved ${count} workspace${count === 1
      ? ""
      : "s"}`);
    return workspaces;
  },
};
