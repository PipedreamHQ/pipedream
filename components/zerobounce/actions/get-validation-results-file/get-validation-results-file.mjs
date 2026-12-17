import zerobounce from "../../zerobounce.app.mjs";
import fs from "fs";
import { ConfigurationError } from "@pipedream/platform";

export default {
  key: "zerobounce-get-validation-results-file",
  name: "Get Validation Results File",
  description: "Downloads the results of a bulk validation file to the `/tmp` directory. The file must have finished processing; use **Get File Status** to check. [See the documentation](https://www.zerobounce.net/docs/email-validation-api-quickstart/v2-get-file)",
  version: "0.0.5",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    zerobounce,
    fileId: {
      propDefinition: [
        zerobounce,
        "fileId",
      ],
    },
    fileName: {
      type: "string",
      label: "File Name",
      description: "The filename to save the file as in the \"/tmp\" directory",
    },
    syncDir: {
      type: "dir",
      accessMode: "write",
      sync: true,
    },
  },
  methods: {
    // An unknown or unfinished file is answered with a JSON error body, often with HTTP 200.
    errorFromBody(response) {
      const contentType = String(response.headers?.["content-type"] || "");
      const body = Buffer.from(response.data);
      if (!contentType.includes("json") && body.subarray(0, 1).toString() !== "{") {
        return null;
      }
      try {
        const data = JSON.parse(body.toString("utf8"));
        return this.zerobounce._errorMessage(data) || "The response was not a results file";
      } catch {
        return null;
      }
    },
  },
  async run({ $ }) {
    const response = await this.zerobounce.getResultsFile({
      $,
      params: {
        file_id: this.fileId,
      },
      responseType: "arraybuffer",
      returnFullResponse: true,
    });

    const error = this.errorFromBody(response);
    if (error) {
      throw new ConfigurationError(`Could not download file ${this.fileId}: ${error}`);
    }

    const filePath = `/tmp/${this.fileName}`;
    fs.writeFileSync(filePath, Buffer.from(response.data));

    $.export("$summary", `File saved to ${filePath}`);

    return filePath;
  },
};
