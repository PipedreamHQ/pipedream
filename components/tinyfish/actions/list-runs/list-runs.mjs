import tinyfish from "../../tinyfish.app.mjs";

export default {
  key: "tinyfish-list-runs",
  name: "List Runs",
  description: "List your TinyFish Web Agent runs, newest first, with optional filters by status or goal text."
    + " Returns run IDs, statuses and goals. Use **Get Run** to read the full result of one run."
    + " [See the documentation](https://docs.tinyfish.ai/tinyagent/api/runs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    tinyfish,
    status: {
      type: "string",
      label: "Status",
      description: "Only return runs with this status. One of `PENDING`, `RUNNING`, `COMPLETED`, `FAILED` or `CANCELLED`, e.g. `COMPLETED`.",
      options: [
        "PENDING",
        "RUNNING",
        "COMPLETED",
        "FAILED",
        "CANCELLED",
      ],
      optional: true,
    },
    goal: {
      type: "string",
      label: "Goal Contains",
      description: "Only return runs whose goal contains this text, e.g. `pricing`.",
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Number of runs to return, from `1` to `100`, e.g. `20`.",
      min: 1,
      max: 100,
      optional: true,
    },
    cursor: {
      type: "string",
      label: "Cursor",
      description: "Pagination cursor from a previous **List Runs** response (the `pagination.next_cursor` field), e.g. `eyJpZCI6IjNhOGQyYzJmLWEyZGYtNGJlMy04YWI2LTdlMWM4YWUyN2EwOCJ9`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.tinyfish.listRuns({
      $,
      params: {
        status: this.status,
        goal: this.goal,
        limit: this.limit,
        cursor: this.cursor,
      },
    });
    const count = Array.isArray(response?.data)
      ? response.data.length
      : 0;
    $.export("$summary", `Found ${count} run${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
