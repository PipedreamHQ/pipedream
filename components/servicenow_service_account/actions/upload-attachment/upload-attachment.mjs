import { ConfigurationError } from "@pipedream/platform";
import { sysId } from "@pipedream/servicenow/common/utils.mjs";
import {
  MAX_ATTACHMENT_BYTES,
  normalizeContentType,
  spoolBoundedSource,
  validateTransferUrl,
} from "../../common/utils.mjs";
import servicenow from "../../servicenow_service_account.app.mjs";

const TABLE_NAME_PATTERN = /^[A-Za-z0-9_]+$/;

export default {
  key: "servicenow_service_account-upload-attachment",
  name: "Upload Attachment",
  description: "Transfers one short-lived Sana file reference to an existing ServiceNow record without placing file bytes in MCP. [See the documentation](https://www.servicenow.com/docs/bundle/zurich-api-reference/page/integrate/inbound-rest/concept/c_AttachmentAPI.html)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    servicenow,
    tableName: {
      type: "string",
      label: "Table Name",
      description: "ServiceNow table containing the target record, for example `sc_cart_item`.",
    },
    tableSysId: {
      type: "string",
      label: "Table Record Sys ID",
      description: "The 32-character `sys_id` of the record in Table Name that will own the attachment. Use the `sys_id` returned by **Get Table Records**. Example: `46d44a23a9fe19810012d100cca80666`.",
    },
    fileName: {
      type: "string",
      label: "File Name",
      description: "The verified file name, including extension. Example: `access-request.pdf`.",
    },
    contentType: {
      type: "string",
      label: "Content Type",
      description: "The verified MIME type. Example: `application/pdf`.",
    },
    sizeBytes: {
      type: "integer",
      label: "Size in Bytes",
      description: "The verified file size. Example: `4096`.",
      min: 1,
      max: MAX_ATTACHMENT_BYTES,
    },
    fileSource: {
      type: "string",
      label: "File Source",
      description: "A short-lived Sana signed-storage URL. Example: `https://storage.googleapis.com/sana-files/access-request.pdf?X-Goog-Signature=...`.",
      format: "file-ref",
      secret: true,
    },
    syncDir: {
      type: "dir",
      accessMode: "read",
      sync: true,
      optional: true,
    },
  },
  async run({ $ }) {
    if (!TABLE_NAME_PATTERN.test(this.tableName)) {
      throw new ConfigurationError("Table Name may contain only letters, numbers, and underscores.");
    }
    const tableSysId = sysId(this.tableSysId, "Table Record Sys ID");
    if (!this.fileName.trim() || !this.contentType.trim()) {
      throw new ConfigurationError("File Name and Content Type must not be empty.");
    }
    const source = validateTransferUrl(this.fileSource);
    const {
      stream, metadata,
    } = await this.servicenow.openAttachmentSource(source, this._sourceFetcher);
    if (metadata.size != null && metadata.size !== this.sizeBytes) {
      stream.destroy();
      throw new ConfigurationError("File Source metadata does not match the verified file size.");
    }
    const sourceContentType = normalizeContentType(metadata.contentType);
    const expectedContentType = normalizeContentType(this.contentType);
    if (sourceContentType && sourceContentType !== expectedContentType) {
      stream.destroy();
      throw new ConfigurationError("File Source metadata does not match the verified content type.");
    }
    const staged = await spoolBoundedSource(stream, this.sizeBytes);
    let response;
    try {
      response = await this.servicenow.uploadAttachment({
        $,
        tableName: this.tableName,
        tableSysId,
        fileName: this.fileName,
        contentType: this.contentType,
        sizeBytes: this.sizeBytes,
        data: staged.stream,
      });
    } finally {
      staged.stream.destroy();
      await staged.cleanup();
    }
    if (!response?.sys_id) {
      throw new ConfigurationError("ServiceNow did not return attachment metadata.");
    }
    $.export("$summary", `Successfully uploaded attachment "${this.fileName}" with ID ${response.sys_id}`);
    return response;
  },
};
