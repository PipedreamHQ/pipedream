import blotato from "../../blotato.app.mjs";

export default {
  key: "blotato-list-schedules",
  name: "List Schedules",
  description: "List the posts scheduled to publish in the future, soonest first."
    + " Each item has the schedule `id`, the time, the account and the post content."
    + " Use the `id` with **Update Schedule** or **Delete Schedule**."
    + " [See the documentation](https://help.blotato.com/rest-api-reference/schedules#list-scheduled-posts)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    blotato,
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of scheduled posts to return, from 1 to 50, e.g. `10`. Defaults to `20`.",
      min: 1,
      max: 50,
      optional: true,
    },
    cursor: {
      type: "string",
      label: "Cursor",
      description: "The `cursor` value from a previous **List Schedules** response, used to get the next page, e.g. `eyJzY2hlZHVsZWRBd...`. Leave empty to get the first page.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.blotato.listSchedules({
      $,
      params: {
        limit: this.limit,
        cursor: this.cursor,
      },
    });

    $.export("$summary", `Retrieved ${response.items.length} of ${response.count} scheduled posts`);

    return response;
  },
};
