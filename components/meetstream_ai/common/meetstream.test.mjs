import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import app from "../meetstream_ai.app.mjs";
import source from "../sources/transcript-ready/transcript-ready.mjs";

test("HTTP failures never export a provider response that echoes private inputs", async (t) => {
  const server = createServer((_request, response) => {
    response.writeHead(429, {
      "content-type": "application/json",
      "retry-after": "5",
    });
    response.end(JSON.stringify({
      message: "private test value",
    }));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const client = {
    ...app.methods,
    $auth: {
      api_key: "fixture-only",
    },
    _baseUrl: () => `http://127.0.0.1:${server.address().port}`,
  };
  const exports = [];
  const $ = {
    context: {},
    export: (...args) => exports.push(args),
  };
  await assert.rejects(client.getBotStatus({
    $,
    botId: "example",
  }), (error) => {
    assert.equal(error.status, 429);
    assert.match(error.message, /Retry after 5 seconds/);
    assert.doesNotMatch(error.message, /private test value/);
    assert.equal(error.config, undefined);
    assert.equal(error.response, undefined);
    return true;
  });
  assert.deepEqual(exports, []);
});

test("redelivery keeps a stable ID while separate transcripts for a bot remain distinct", async () => {
  const signingSecret = "illustrative-test-secret";
  const timestamp = new Date().toISOString();
  const eventName = "transcription.processed";

  async function deliver(fields) {
    const bodyRaw = JSON.stringify({
      event: eventName,
      bot_id: "one-bot",
      timestamp,
      ...fields,
    });
    const signature = createHmac("sha256", signingSecret).update(bodyRaw)
      .digest("hex");
    let emittedId;
    let status;
    await source.run.call({
      signingSecret,
      http: {
        respond: (response) => {
          status = response.status;
        },
      },
      $emit: (_event, metadata) => {
        emittedId = metadata.id;
      },
    }, {
      method: "POST",
      headers: {
        "x-meetstream-signature": `sha256=${signature}`,
      },
      bodyRaw,
    });
    return {
      status,
      emittedId,
    };
  }

  const first = await deliver({
    bot_event: eventName,
    transcript_id: "first",
    event_id: "event-1",
  });
  const resend = await deliver({
    status: "Success",
    transcript_id: "first",
    timestamp: new Date(Date.now() - 1000).toISOString(),
  });
  assert.equal(first.status, 204);
  assert.match(first.emittedId, /^[0-9a-f]{64}$/);
  assert.deepEqual(resend, first);
  const second = await deliver({
    bot_event: eventName,
    transcript_id: "second",
  });
  assert.notEqual(second.emittedId, first.emittedId);
  const retry = await deliver({
    bot_event: eventName,
    event_id: "stable-provider-id",
  });
  assert.equal(retry.emittedId, "stable-provider-id");
  const unidentified = await deliver({
    status: "Done",
  });
  assert.deepEqual(unidentified, {
    status: 422,
    emittedId: undefined,
  });
});
