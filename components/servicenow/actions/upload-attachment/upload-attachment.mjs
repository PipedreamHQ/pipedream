import {
  ConfigurationError, getFileStreamAndMetadata,
} from "@pipedream/platform";
import servicenow from "../../servicenow.app.mjs";
import constants from "../../common/constants.mjs";
import {
  defaultFileName, sysId,
} from "../../common/utils.mjs";

export default {
  key: "servicenow-upload-attachment",
  name: "Upload Attachment",
  description: "Attach a file, given as a URL or a `/tmp` path, to an existing ServiceNow record. Use it for incident evidence, or to create the attachment a catalog attachment variable needs (table `sc_cart_item`, record id the `cart_item` from **View Cart**). Not for downloading attachments: use **Get Article Attachment** for knowledge articles. The file must be 25 MiB or smaller (the size is checked before upload when the source reports it). An existing attachment with the same name is not replaced: a new attachment is created next to it. Returns the new attachment's `sys_id`, `file_name`, `size_bytes`, `content_type` and `download_link`. Example: table=`incident`, recordId=`9de5069c5afe602b2ea0a04b66beb2c0`, filePath=`https://example.com/crash-log.txt` → attachment record with its `sys_id` and `file_name` `crash-log.txt`. [See the documentation](https://www.servicenow.com/docs/r/api-reference/rest-apis/c_AttachmentAPI.html)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    servicenow,
    table: {
      type: "string",
      label: "Table",
      description: "Name (not label) of the table the record lives in. Use `sc_cart_item` for a cart line; for other records use the table from **Submit Record Producer**, **Create Table Record**, or **Search Records by Keyword**. Example: `incident`.",
    },
    recordId: {
      type: "string",
      label: "Record ID",
      description: "The 32-character `sys_id` of the record to attach the file to. Get it from **View Cart** (`cart_item`), **Submit Record Producer**, **Create Table Record**, **Get Table Records**, or **Search Records by Keyword**. Example: `9de5069c5afe602b2ea0a04b66beb2c0`.",
    },
    filePath: {
      type: "string",
      label: "File Path or URL",
      description: "The file to upload: a public file URL or a path in the `/tmp` directory. Example: `https://example.com/crash-log.txt` or `/tmp/crash-log.txt`.",
      format: "file-ref",
    },
    fileName: {
      type: "string",
      label: "File Name",
      description: "Name to store the attachment under, including the extension. Defaults to the file's own name. Example: `receipt-2026-12-18.pdf`.",
      optional: true,
    },
    syncDir: {
      type: "dir",
      accessMode: "read",
      sync: true,
      optional: true,
    },
  },
  async run({ $ }) {
    const recordId = sysId(this.recordId, "recordId");
    const {
      stream, metadata,
    } = await getFileStreamAndMetadata(this.filePath);

    if (metadata?.size > constants.MAX_ATTACHMENT_BYTES) {
      stream.destroy();
      throw new ConfigurationError(`The file is ${metadata.size} bytes, but this action uploads at most ${constants.MAX_ATTACHMENT_BYTES} bytes (25 MiB). Split or compress the file.`);
    }

    const fileName = this.fileName?.trim() || defaultFileName(metadata?.name, this.filePath);
    if (!fileName) {
      stream.destroy();
      throw new ConfigurationError("`fileName` is required when the file source has no name.");
    }

    const response = await this.servicenow.uploadAttachment({
      $,
      params: {
        table_name: this.table,
        table_sys_id: recordId,
        file_name: fileName,
      },
      contentType: metadata?.contentType,
      contentLength: metadata?.size,
      data: stream,
    });

    $.export("$summary", `Attached ${response?.file_name ?? fileName} to ${this.table}/${recordId} (${response?.size_bytes ?? metadata?.size} bytes)`);

    return response;
  },
};
