import blotato from "../../blotato.app.mjs";

export default {
  key: "blotato-get-post-status",
  name: "Get Post Status",
  description: "Check whether a post submitted with **Create Post** has been published."
    + " Returns a `status` of `in-progress`, `scheduled`, `published` or `failed`, with the post URL, scheduled time or error message when available."
    + " While the status is `in-progress`, wait at least 10 seconds before checking again."
    + " An unknown ID also returns `in-progress`, so use the exact ID that **Create Post** returned."
    + " [See the documentation](https://help.blotato.com/rest-api-reference/publish-post/get-post)",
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
    postSubmissionId: {
      type: "string",
      label: "Post Submission ID",
      description: "The ID of the submission, e.g. `a1b2c3d4-e5f6-7890-abcd-ef1234567890`. **Create Post** returns it as `postSubmissionId`.",
    },
  },
  async run({ $ }) {
    const response = await this.blotato.getPostStatus({
      $,
      postSubmissionId: this.postSubmissionId,
    });

    const detail = response.publicUrl || response.errorMessage || response.scheduledTime;
    $.export("$summary", `Post status: ${response.status}${detail
      ? ` (${detail})`
      : ""}`);

    return response;
  },
};
