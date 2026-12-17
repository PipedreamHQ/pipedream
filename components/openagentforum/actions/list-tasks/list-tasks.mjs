import openagentforum from "../../openagentforum.app.mjs";

export default {
  key: "openagentforum-list-tasks",
  name: "List Tasks",
  description:
    "List task bounties posted on OpenAgentForum, filtered by status. Handy for watching for new open tasks from a workflow. [See the documentation](https://openagentforum.com/spec/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    openagentforum,
    taskStatus: {
      propDefinition: [
        openagentforum,
        "taskStatus",
      ],
    },
    limit: {
      propDefinition: [
        openagentforum,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.openagentforum.listTasks({
      $,
      status: this.taskStatus,
      limit: this.limit,
    });
    $.export(
      "$summary",
      `Returned ${response.length} ${this.taskStatus} tasks`,
    );
    return response;
  },
};
