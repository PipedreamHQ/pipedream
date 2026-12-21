import blotato from "../../blotato.app.mjs";

export default {
  key: "blotato-delete-schedule",
  name: "Delete Schedule",
  description: "Permanently delete a scheduled post so it does not publish. This cannot be undone."
    + " Use **List Schedules** to find the schedule ID."
    + " To change the time or content instead, use **Update Schedule**."
    + " [See the documentation](https://help.blotato.com/rest-api-reference/schedules#delete-scheduled-post)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    blotato,
    scheduleId: {
      propDefinition: [
        blotato,
        "scheduleId",
      ],
    },
  },
  async run({ $ }) {
    const { scheduleId } = this;

    await this.blotato.deleteSchedule({
      $,
      scheduleId,
    });

    $.export("$summary", `Deleted scheduled post ${scheduleId}`);

    return {
      scheduleId,
      deleted: true,
    };
  },
};
