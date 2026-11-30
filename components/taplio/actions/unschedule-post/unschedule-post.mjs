import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-unschedule-post",
  name: "Unschedule Post",
  description: "Takes a scheduled post out of the Taplio queue and turns it back into a draft. Requires the Starter plan or above. [See the documentation](https://api.taplio.com/#tag/Posts/paths/~1v1~1posts~1drafts~1{id}~1unschedule/post)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    taplio,
    scheduledPostId: {
      propDefinition: [
        taplio,
        "scheduledPostId",
      ],
    },
  },
  async run({ $ }) {
    const { data } = await this.taplio.unschedulePost({
      $,
      draftId: this.scheduledPostId,
    });
    $.export("$summary", `Successfully unscheduled post ${this.scheduledPostId}`);
    return data;
  },
};
