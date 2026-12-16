import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { test } from "node:test";
import { axios } from "@pipedream/platform";
import action from "./upload-attachment.mjs";
import {
  MAX_ATTACHMENT_BYTES,
  normalizeContentType,
  spoolBoundedSource, validateTransferUrl,
} from "../../common/utils.mjs";

test("exposes attachment upload through the service-account app", () => {
  assert.equal(action.key, "servicenow_service_account-upload-attachment");
  assert.equal(action.props.servicenow.app, "servicenow_service_account");
  assert.equal(typeof action.props.servicenow.methods.uploadAttachment, "function");
  assert.equal(action.props.fileSource.format, "file-ref");
  assert.equal(action.props.fileSource.secret, true);
  assert.equal(action.props.contentBase64, undefined);
  assert.deepEqual(
    [
      "tableName",
      "tableSysId",
      "fileName",
      "contentType",
      "sizeBytes",
      "fileSource",
    ].filter((name) => !action.props[name]),
    [],
  );
});

test("sends a stream with an explicit content length to the ServiceNow API", async () => {
  const data = Readable.from([
    Buffer.from("test"),
  ]);
  const request = await action.props.servicenow.methods.uploadAttachment.call({
    async _makeRequest(args) {
      return args;
    },
  }, {
    tableName: "sc_cart_item",
    tableSysId: "a".repeat(32),
    fileName: "request.txt",
    contentType: "text/plain",
    sizeBytes: 4,
    data,
  });

  assert.equal(request.headers["Content-Length"], 4);
  assert.equal(request.data, data);
  assert.equal(Buffer.isBuffer(request.data), false);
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
  const staged = await spoolBoundedSource(Readable.from([
    Buffer.from("test"),
  ]), 4);
  const chunks = [];
  for await (const chunk of staged.stream) {
    chunks.push(chunk);
  }
  await staged.cleanup();
  assert.deepEqual(Buffer.concat(chunks), Buffer.from("test"));
  await assert.rejects(
    spoolBoundedSource(Readable.from([
      Buffer.from("too long"),
    ]), 4),
    /more bytes than expected/,
  );
  await assert.rejects(
    spoolBoundedSource(Readable.from([
      Buffer.from("short"),
    ]), 6),
    /incomplete file/,
  );
  await assert.rejects(
    spoolBoundedSource(Readable.from([
      Buffer.alloc(MAX_ATTACHMENT_BYTES + 1),
    ]), MAX_ATTACHMENT_BYTES + 1),
    /more bytes than expected/,
  );
});

test("stops reading an unknown-length source when it exceeds the verified size", async () => {
  let chunksProduced = 0;
  const source = Readable.from((async function* () {
    while (chunksProduced < 100) {
      chunksProduced += 1;
      yield Buffer.alloc(4);
    }
  })());

  await assert.rejects(
    spoolBoundedSource(source, 4),
    /more bytes than expected/,
  );
  assert.ok(chunksProduced < 100);
});

test("preserves a near-limit attachment byte-for-byte", async () => {
  const expected = Buffer.alloc(MAX_ATTACHMENT_BYTES - 1, 0x61);
  const staged = await spoolBoundedSource(Readable.from([
    expected,
  ]), expected.length);
  let size = 0;
  let lastChunk;
  for await (const chunk of staged.stream) {
    size += chunk.length;
    lastChunk = chunk;
  }
  await staged.cleanup();
  assert.equal(size, expected.length);
  assert.deepEqual(lastChunk.subarray(-16), expected.subarray(-16));
});

test("sends a near-limit stream through the platform request wrapper", async () => {
  const expectedSize = MAX_ATTACHMENT_BYTES - 1;
  const staged = await spoolBoundedSource(Readable.from([
    Buffer.alloc(expectedSize, 0x61),
  ]), expectedSize);
  let receivedBytes = 0;
  const server = createServer((request, response) => {
    request.on("data", (chunk) => {
      receivedBytes += chunk.length;
    });
    request.on("end", () => {
      response.writeHead(200, {
        "Content-Type": "application/json",
      });
      response.end("{}");
    });
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert.equal(typeof address, "object");
  try {
    await axios({
      export() {},
    }, {
      method: "post",
      url: `http://127.0.0.1:${address.port}/attachment`,
      headers: {
        "Content-Length": expectedSize,
        "Content-Type": "application/octet-stream",
      },
      data: staged.stream,
    });
  } finally {
    staged.stream.destroy();
    await staged.cleanup();
    server.close();
    await once(server, "close");
  }
  assert.equal(receivedBytes, expectedSize);
});

test("normalizes MIME parameters on both sides", () => {
  assert.equal(normalizeContentType(" Text/Plain; charset=utf-8 "), "text/plain");
  assert.equal(normalizeContentType("text/plain; Charset=UTF-8"), "text/plain");
});

test("redacts signed URLs from source-fetch failures", async () => {
  const secretSource = "https://storage.googleapis.com/bucket/file?X-Goog-Signature=secret";
  await assert.rejects(
    action.props.servicenow.methods.openAttachmentSource(secretSource, async () => {
      throw new Error(`Failed to fetch ${secretSource}: 403`);
    }),
    (error) => {
      assert.match(error.message, /could not be fetched/);
      assert.doesNotMatch(error.message, /secret|storage\.googleapis/);
      return true;
    },
  );
});

test("loads with the published platform fallback before the unbuffered helper releases", async () => {
  const {
    stream, metadata,
  } = await action.props.servicenow.methods.openAttachmentSource("data:text/plain;base64,dGVzdA==");
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  assert.equal(metadata.size, 4);
  assert.deepEqual(Buffer.concat(chunks), Buffer.from("test"));
});

test("uploads matching content types from an unknown-length source", async () => {
  const content = Buffer.from("test");
  const summaries = [];
  const context = {
    ...action,
    tableName: "sc_cart_item",
    tableSysId: "a".repeat(32),
    fileName: "request.txt",
    contentType: "text/plain; charset=utf-8",
    sizeBytes: content.length,
    fileSource: "https://storage.googleapis.com/sana-files/request.txt?X-Goog-Signature=secret",
    async _sourceFetcher() {
      return {
        stream: Readable.from([
          content,
        ]),
        metadata: {
          contentType: "text/plain; Charset=UTF-8",
        },
      };
    },
    servicenow: {
      openAttachmentSource: action.props.servicenow.methods.openAttachmentSource,
      async uploadAttachment(args) {
        assert.equal(args.sizeBytes, content.length);
        assert.equal(Buffer.isBuffer(args.data), false);
        const chunks = [];
        for await (const chunk of args.data) {
          chunks.push(chunk);
        }
        assert.deepEqual(Buffer.concat(chunks), content);
        return {
          sys_id: "b".repeat(32),
        };
      },
    },
  };
  const result = await action.run.call(context, {
    $: {
      export(...args) {
        summaries.push(args);
      },
    },
  });

  assert.equal(result.sys_id, "b".repeat(32));
  assert.equal(summaries.length, 1);
});

test("rejects genuinely different content types before ServiceNow", async () => {
  let uploadCalled = false;
  const context = {
    ...action,
    tableName: "sc_cart_item",
    tableSysId: "a".repeat(32),
    fileName: "request.txt",
    contentType: "text/plain",
    sizeBytes: 4,
    fileSource: "https://storage.googleapis.com/sana-files/request.txt?X-Goog-Signature=secret",
    async _sourceFetcher() {
      return {
        stream: Readable.from([
          Buffer.from("test"),
        ]),
        metadata: {
          size: 4,
          contentType: "application/pdf",
        },
      };
    },
    servicenow: {
      openAttachmentSource: action.props.servicenow.methods.openAttachmentSource,
      async uploadAttachment() {
        uploadCalled = true;
      },
    },
  };

  await assert.rejects(
    action.run.call(context, {
      $: {
        export() {},
      },
    }),
    /content type/,
  );
  assert.equal(uploadCalled, false);
});
