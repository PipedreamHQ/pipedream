import zerobounce from "../../zerobounce.app.mjs";

export default {
  key: "zerobounce-get-file-status",
  name: "Get File Status",
  description: "Returns the processing status of a bulk validation file, such as `Queued`, `Processing` or `Complete`, and its completion percentage. [See the documentation](https://www.zerobounce.net/docs/email-validation-api-quickstart/v2-file-status)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    zerobounce,
    fileId: {
      propDefinition: [
        zerobounce,
        "fileId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.zerobounce.getFileStatus({
      $,
      params: {
        file_id: this.fileId,
      },
    });
    $.export("$summary", `File ${response.file_name || this.fileId} is ${response.file_status} (${response.complete_percentage})`);
    return response;
  },
};
