import {
  ConfigurationError, getFileStreamAndMetadata,
} from "@pipedream/platform";
import { assertSysId } from "../../../servicenow/common/utils.mjs";
import servicenow from "../../servicenow_service_account.app.mjs";

const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024;
const TABLE_NAME_PATTERN = /^[A-Za-z0-9_]+$/;
const GOOGLE_STORAGE_HOSTS = new Set([
  "storage.googleapis.com",
]);
const AWS_STORAGE_HOST_PATTERN = /^(?:s3(?:[.-][a-z0-9-]+)?|[a-z0-9.-]+\.s3(?:[.-][a-z0-9-]+)?)\.amazonaws\.com$/;

export function validateTransferUrl(value) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new ConfigurationError("File Source must be a valid HTTPS attachment-transfer URL.");
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  const isGoogleStorage = GOOGLE_STORAGE_HOSTS.has(host) || host.endsWith(".storage.googleapis.com");
  const isAwsStorage = AWS_STORAGE_HOST_PATTERN.test(host);
  const hasSignature = [
    "X-Goog-Signature",
    "X-Amz-Signature",
    "Signature",
  ].some((key) => parsed.searchParams.has(key));
  if (
    parsed.protocol !== "https:"
    || parsed.username
    || parsed.password
    || parsed.port
    || (!isGoogleStorage && !isAwsStorage)
    || !hasSignature
    || parsed.pathname === "/"
  ) {
    throw new ConfigurationError("File Source is not an approved Sana signed-storage URL.");
  }
  return parsed.toString();
}

export async function readBoundedSource(stream, expectedSize) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    const buffer = Buffer.from(chunk);
    size += buffer.length;
    if (size > MAX_ATTACHMENT_BYTES || size > expectedSize) {
      stream.destroy();
      throw new ConfigurationError("File Source returned more bytes than expected.");
    }
    chunks.push(buffer);
  }
  if (size !== expectedSize) {
    throw new ConfigurationError("File Source returned an incomplete file.");
  }
  return Buffer.concat(chunks, size);
}

export async function openSource(source, fetcher = getFileStreamAndMetadata) {
  try {
    return await fetcher(source);
  } catch {
    throw new ConfigurationError("Sana file transfer could not be fetched.");
  }
}

export default {
  key: "servicenow_service_account-upload-attachment",
  name: "Upload Attachment",
  description: "Transfers one short-lived Sana file reference to an existing ServiceNow record without placing file bytes in MCP.",
  version: "0.1.0",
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
      description: "The 32-character sys_id of the record that will own the attachment.",
    },
    fileName: {
      type: "string",
      label: "File Name",
      description: "The verified file name, including extension.",
    },
    contentType: {
      type: "string",
      label: "Content Type",
      description: "The verified MIME type.",
    },
    sizeBytes: {
      type: "integer",
      label: "Size in Bytes",
      description: "The verified file size.",
      min: 1,
      max: MAX_ATTACHMENT_BYTES,
    },
    fileSource: {
      type: "string",
      label: "File Source",
      description: "A short-lived Sana signed-storage URL.",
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
    const tableSysId = assertSysId(this.tableSysId, "Table Record Sys ID");
    if (!this.fileName.trim() || !this.contentType.trim()) {
      throw new ConfigurationError("File Name and Content Type must not be empty.");
    }
    const source = validateTransferUrl(this.fileSource);
    const {
      stream, metadata,
    } = await openSource(source);
    if (metadata.size !== this.sizeBytes) {
      stream.destroy();
      throw new ConfigurationError("File Source metadata does not match the verified file size.");
    }
    const contentType = String(metadata.contentType || "").split(";", 1)[0].trim();
    if (contentType && contentType.toLowerCase() !== this.contentType.toLowerCase()) {
      stream.destroy();
      throw new ConfigurationError("File Source metadata does not match the verified content type.");
    }
    const data = await readBoundedSource(stream, this.sizeBytes);
    const response = await this.servicenow.uploadAttachment({
      $,
      tableName: this.tableName,
      tableSysId,
      fileName: this.fileName,
      contentType: this.contentType,
      data,
    });
    if (!response?.sys_id) {
      throw new ConfigurationError("ServiceNow did not return attachment metadata.");
    }
    $.export("$summary", `Successfully uploaded attachment "${this.fileName}" with ID ${response.sys_id}`);
    return response;
  },
};
