import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { test } from "node:test";
import action, {
  openSource, readBoundedSource, validateTransferUrl,
} from "./upload-attachment.mjs";

test("exposes attachment upload through the service-account app", () => {
  assert.equal(action.key, "servicenow_service_account-upload-attachment");
  assert.equal(action.props.servicenow.app, "servicenow_service_account");
  assert.equal(typeof action.props.servicenow.methods.uploadAttachment, "function");
  assert.equal(action.props.fileSource.format, "file-ref");
  assert.equal(action.props.fileSource.secret, true);
  assert.equal(action.props.contentBase64, undefined);
});

test("accepts only signed Sana storage URLs", () => {
  const source = "https://storage.googleapis.com/sana-files/file.pdf?X-Goog-Signature=secret";
  assert.equal(validateTransferUrl(source), source);
  const s3Source = "https://sana-files.s3.us-west-2.amazonaws.com/file.pdf?X-Amz-Signature=secret";
  assert.equal(validateTransferUrl(s3Source), s3Source);
  assert.throws(
    () => validateTransferUrl("https://example.com/file.pdf"),
    /approved Sana signed-storage URL/,
  );
  assert.throws(
    () => validateTransferUrl("https://storage.googleapis.com/sana-files/file.pdf"),
    /approved Sana signed-storage URL/,
  );
});

test("reads exactly the verified number of bytes", async () => {
  const content = await readBoundedSource(Readable.from([
    Buffer.from("test"),
  ]), 4);
  assert.deepEqual(content, Buffer.from("test"));
  await assert.rejects(
    readBoundedSource(Readable.from([
      Buffer.from("too long"),
    ]), 4),
    /more bytes than expected/,
  );
});

test("redacts signed URLs from source-fetch failures", async () => {
  const secretSource = "https://storage.googleapis.com/bucket/file?X-Goog-Signature=secret";
  await assert.rejects(
    openSource(secretSource, async () => {
      throw new Error(`Failed to fetch ${secretSource}: 403`);
    }),
    (error) => {
      assert.match(error.message, /could not be fetched/);
      assert.doesNotMatch(error.message, /secret|storage\.googleapis/);
      return true;
    },
  );
});
