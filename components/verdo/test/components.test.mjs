// Offline tests for the Verdo components: each action and source runs against a fake app whose
// _makeRequest records the request instead of sending it. Run: node --test test/
// (Not part of the Pipedream PR; Pipedream's repo has no per-app tests.)

import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import {
  readdirSync, readFileSync,
} from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import app from "../verdo.app.mjs";
import createDecision from "../actions/create-decision/create-decision.mjs";
import getDecision from "../actions/get-decision/get-decision.mjs";
import listDecisions from "../actions/list-decisions/list-decisions.mjs";
import searchPast from "../actions/search-decisions/search-decisions.mjs";
import cancelDecision from "../actions/cancel-decision/cancel-decision.mjs";
import editDecision from "../actions/edit-decision/edit-decision.mjs";
import decided from "../sources/new-decision-settled/new-decision-settled.mjs";
import {
  verifySignature, MAX_AGE_SECONDS,
} from "../sources/common/base.mjs";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");

/** The app with _makeRequest replaced: records calls, answers `reply`. */
function fakeApp(reply = {}) {
  const calls = [];
  const verdo = {
    $auth: {
      api_key: "vdok_test",
    },
  };
  for (const [
    k,
    fn,
  ] of Object.entries(app.methods)) verdo[k] = fn.bind(verdo);
  verdo._makeRequest = async (opts) => {
    calls.push(opts);
    return typeof reply === "function"
      ? reply(opts)
      : reply;
  };
  return {
    verdo,
    calls,
  };
}

const $ = () => {
  const exported = {};
  return {
    exported,
    export: (k, v) => void (exported[k] = v),
  };
};

async function runAction(component, props, reply) {
  const {
    verdo, calls,
  } = fakeApp(reply);
  const ctx = $();
  const result = await component.run.call({
    verdo,
    ...props,
  }, {
    $: ctx,
  });
  return {
    result,
    calls,
    summary: ctx.exported.$summary,
  };
}

test("every component follows Pipedream's conventions", () => {
  const files = [];
  for (const kind of [
    "actions",
    "sources",
  ]) {
    for (const dir of readdirSync(join(ROOT, kind))) {
      if (dir === "common") continue;
      files.push(join(ROOT, kind, dir, `${dir}.mjs`));
    }
  }
  assert.equal(files.length, 11);
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    const dir = f.split(/[\\/]/).at(-2);
    assert.match(src, new RegExp(`key: "verdo-${dir}"`), `${dir}: key must be verdo-<folder>`);
    assert.match(src, /version: "0\.0\.1"/, `${dir}: version`);
    assert.match(src, /\[See the documentation\]\(https:\/\/verdo\.ink\/docs\/api\)/, `${dir}: docs link`);
    if (f.includes("actions")) {
      assert.match(src, /annotations: \{/, `${dir}: annotations`);
      assert.match(src, /^ {2}ai: "optimized",$/m, `${dir}: top-level ai: "optimized"`);
    }
    assert.doesNotMatch(src, /\bsettle\b(?!d)/i, `${dir}: brand`); // "decision.settled" is Verdo's event name
  }
});

test("Create Decision sends the decision and never a vote", async () => {
  const {
    result, calls, summary,
  } = await runAction(createDecision, {
    title: "Ship it?",
    options: [
      "Yes",
      " No ",
      "",
    ],
    authorityMode: "majority",
    deadlineHours: 4,
    tags: [
      "eng",
    ],
    idempotencyKey: "k1",
    channelId: "C0123456789",
  }, {
    id: "d1",
    url: "u",
    created: true,
    replayed: false,
  });
  assert.deepEqual(calls[0].method, "POST");
  assert.equal(calls[0].path, "/zapier/decisions");
  assert.deepEqual(calls[0].data, {
    title: "Ship it?",
    options: [
      "Yes",
      "No",
    ],
    authority_mode: "majority",
    deadline_hours: 4,
    participants: undefined,
    anonymous: undefined,
    channel_id: "C0123456789",
    tags: [
      "eng",
    ],
    idempotency_key: "k1",
    source_agent: "pipedream",
  });
  assert.equal(result.id, "d1");
  assert.equal(summary, "Created decision d1");
});

test("Create Decision offers no voting method: Verdo counts every new decision as single choice", () => {
  assert.equal(app.propDefinitions.method, undefined);
  assert.equal(createDecision.props.method, undefined);
});

test("Create Decision validates options and title before calling Verdo", async () => {
  await assert.rejects(runAction(createDecision, {
    title: "Q?",
    options: [
      "Only",
    ],
  }), /2 to 10 answers/);
  await assert.rejects(runAction(createDecision, {
    title: "x".repeat(141),
    options: [
      "a",
      "b",
    ],
  }), /at most 140/);
});

test("Create Decision reports an idempotent replay", async () => {
  const { summary } = await runAction(createDecision, {
    title: "Q?",
    options: [
      "a",
      "b",
    ],
    idempotencyKey: "k",
  }, {
    id: "d1",
    replayed: true,
  });
  assert.match(summary, /Returned the open decision d1/);
});

test("Get Decision reads one decision", async () => {
  const {
    result, calls, summary,
  } = await runAction(getDecision, {
    decisionId: "d 1",
  }, {
    decision: {
      decision_id: "d 1",
      status: "decided",
      outcome: null,
      outcome_option_label: "Yes",
    },
  });
  assert.equal(calls[0].path, "/zapier/decisions/d%201");
  assert.equal(result.outcome_option_label, "Yes");
  assert.equal(summary, "Decision d 1 is decided: Yes");
});

test("Get Decision never shows the review verdict as the chosen option", async () => {
  const reviewed = await runAction(getDecision, {
    decisionId: "d1",
  }, {
    decision: {
      decision_id: "d1",
      status: "implemented",
      outcome: "failed",
      outcome_option_label: "Yes",
    },
  });
  assert.equal(reviewed.summary, "Decision d1 is implemented: Yes");
  const none = await runAction(getDecision, {
    decisionId: "d1",
  }, {
    decision: {
      decision_id: "d1",
      status: "decided",
      outcome: "failed",
      outcome_option_label: null,
    },
  });
  assert.equal(none.summary, "Decision d1 is decided");
});

test("List Decisions joins filters with commas", async () => {
  const {
    result, calls, summary,
  } = await runAction(listDecisions, {
    query: "pricing",
    lifecycleStatus: [
      "active",
      "decided",
    ],
    tags: [
      "eng",
      "ops",
    ],
    sourceAgent: "pipedream",
  }, {
    decisions: [
      {
        id: "a",
      },
    ],
  });
  assert.equal(calls[0].path, "/zapier/decisions/search");
  assert.deepEqual(calls[0].params, {
    query: "pricing",
    lifecycle_status: "active,decided",
    tags: "eng,ops",
    source_agent: "pipedream",
  });
  assert.equal(result.length, 1);
  assert.equal(summary, "Found 1 decision");
});

test("Search Decisions uses the precedent route", async () => {
  const {
    calls, summary,
  } = await runAction(searchPast, {
    query: "pricing",
    limit: 3,
  }, {
    decisions: [
      {
        id: "p",
      },
      {
        id: "q",
      },
    ],
    execution_authorized: false,
  });
  assert.equal(calls[0].path, "/zapier/decisions/precedent");
  assert.deepEqual(calls[0].params, {
    query: "pricing",
    limit: 3,
  });
  assert.equal(summary, "Found 2 past decisions");
});

test("Cancel Decision posts the reason", async () => {
  const {
    calls, summary,
  } = await runAction(cancelDecision, {
    decisionId: "d1",
    reason: "Duplicate",
  }, {
    id: "d1",
    status: "cancelled",
  });
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].path, "/v1/decisions/d1/cancel");
  assert.deepEqual(calls[0].data, {
    reason: "Duplicate",
  });
  assert.equal(summary, "Decision d1 is now cancelled");
});

test("Edit Decision posts only the fields the edit route accepts", async () => {
  const {
    calls, summary,
  } = await runAction(editDecision, {
    decisionId: "d1",
    title: "Ship v2?",
    options: [
      "Yes",
      " No ",
      "",
    ],
  }, {
    id: "d1",
    changed: true,
    votes_voided: 2,
  });
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].path, "/v1/decisions/d1/edit");
  assert.deepEqual(calls[0].data, {
    title: "Ship v2?",
    options: [
      "Yes",
      "No",
    ],
  });
  assert.equal(summary, "Updated decision d1; 2 vote(s) voided");
});

test("Edit Decision refuses an empty edit and bad options before calling Verdo", async () => {
  await assert.rejects(runAction(editDecision, {
    decisionId: "d1",
  }), /at least one/);
  await assert.rejects(runAction(editDecision, {
    decisionId: "d1",
    options: [
      "Only",
    ],
  }), /2 to 10 answers/);
});

test("the app sends the key as X-Api-Key to verdo.ink", () => {
  assert.equal(app.methods._baseUrl(), "https://verdo.ink/api");
  assert.match(readFileSync(join(ROOT, "verdo.app.mjs"), "utf8"), /"X-Api-Key": this\.\$auth\.api_key/);
});

// ── Sources ──

function fakeSource(component, reply) {
  const {
    verdo, calls,
  } = fakeApp(reply);
  const store = new Map();
  const emitted = [];
  const responses = [];
  const self = {
    verdo,
    db: {
      get: (k) => store.get(k),
      set: (k, v) => store.set(k, v),
    },
    http: {
      endpoint: "https://eo123.m.pipedream.net",
      respond: (r) => responses.push(r),
    },
    $emit: (body, meta) => emitted.push({
      body,
      meta,
    }),
  };
  for (const [
    k,
    fn,
  ] of Object.entries(component.methods)) self[k] = fn.bind(self);
  return {
    self,
    calls,
    store,
    emitted,
    responses,
  };
}

const sign = (secret, ts, body) => `sha256=${createHmac("sha256", secret).update(`${ts}.${body}`)
  .digest("hex")}`;

test("a source subscribes on deploy and unsubscribes on delete", async () => {
  const s = fakeSource(decided, (o) => (o.method === "POST"
    ? {
      subscription_id: "sub1",
      signing_secret: "whsec_test",
      event_type: "decision.settled",
    }
    : {
      ok: true,
    }));
  await decided.hooks.activate.call(s.self);
  assert.deepEqual(s.calls[0], {
    method: "POST",
    path: "/v1/webhooks/subscribe",
    data: {
      url: "https://eo123.m.pipedream.net",
      event_type: "decision.settled",
    },
  });
  assert.deepEqual(s.store.get("subscription"), {
    id: "sub1",
    secret: "whsec_test",
  });
  await decided.hooks.deactivate.call(s.self);
  assert.deepEqual(s.calls[1], {
    method: "DELETE",
    path: "/v1/webhooks/sub1",
  });
  assert.deepEqual(s.store.get("subscription"), {});
});

test("a source emits a correctly signed delivery, deduped on the decision id", async () => {
  const s = fakeSource(decided);
  s.store.set("subscription", {
    id: "sub1",
    secret: "whsec_test",
  });
  const body = JSON.stringify(decided.sampleEmit);
  const ts = Math.floor(Date.now() / 1000);
  await decided.run.call(s.self, {
    headers: {
      "X-Verdo-Timestamp": String(ts),
      "X-Verdo-Signature": sign("whsec_test", ts, body),
    },
    body: JSON.parse(body),
    bodyRaw: body,
  });
  assert.deepEqual(s.responses, [
    {
      status: 200,
    },
  ]);
  assert.equal(s.emitted.length, 1);
  assert.equal(s.emitted[0].meta.id, "3f1e2d4c-5b6a-4789-8a1b-2c3d4e5f6a7b"); // dedupe on the decision id
  assert.equal(s.emitted[0].meta.summary, "Decided: Ship the v2 pricing page this week? → Ship it");
});

test("a source timestamps the event with decided_at when Verdo sends it", () => {
  const s = fakeSource(decided);
  const meta = s.self.generateMeta({
    decision_id: "d1",
    timestamp: "2026-12-14T12:00:00.000Z",
    data: {
      title: "Q",
      decided_at: "2026-12-14T11:59:00.000Z",
    },
  });
  assert.equal(meta.ts, Date.parse("2026-12-14T11:59:00.000Z"));
  assert.equal(s.self.generateMeta({
    decision_id: "d1",
    timestamp: "2026-12-14T12:00:00.000Z",
    data: {
      title: "Q",
    },
  }).ts, Date.parse("2026-12-14T12:00:00.000Z"));
});

test("a source refuses a bad, missing or stale signature", async () => {
  const body = JSON.stringify(decided.sampleEmit);
  const now = Math.floor(Date.now() / 1000);
  for (const headers of [
    {
      "x-verdo-timestamp": String(now),
      "x-verdo-signature": sign("wrong_secret", now, body),
    },
    {
      "x-verdo-timestamp": String(now),
    },
    {
      "x-verdo-timestamp": String(now - MAX_AGE_SECONDS - 1),
      "x-verdo-signature": sign("whsec_test", now - MAX_AGE_SECONDS - 1, body),
    },
  ]) {
    const s = fakeSource(decided);
    s.store.set("subscription", {
      id: "sub1",
      secret: "whsec_test",
    });
    await decided.run.call(s.self, {
      headers,
      body: JSON.parse(body),
      bodyRaw: body,
    });
    assert.equal(s.responses[0].status, 401);
    assert.equal(s.emitted.length, 0);
  }
});

test("verifySignature falls back to the re-serialized body", () => {
  const body = {
    event: "decision.settled",
    decision_id: "d1",
    data: {
      title: "Q",
    },
  };
  const raw = JSON.stringify(body);
  const ts = 1_800_000_000;
  assert.equal(verifySignature({
    secret: "s",
    timestamp: String(ts),
    signature: sign("s", ts, raw),
    rawBody: JSON.stringify(body),
    nowSeconds: ts,
  }), true);
});
