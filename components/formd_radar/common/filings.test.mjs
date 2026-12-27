// node --test components/formd_radar/common/filings.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import formdRadar from "../formd_radar.app.mjs";
import paid from "../sources/new-filings/new-filings.mjs";
import preview from "../sources/new-funding-raises/new-funding-raises.mjs";
import {
  filingEventId,
  parseFilingCsv,
} from "./utils.mjs";

function filings(count, prefix, date = "2026-12-24") {
  return Array.from({
    length: count,
  }, (_, i) => ({
    ...paid.sampleEmit,
    accession_number: prefix + i,
    filed_date: date,
  }));
}

function sourceContext(source, pollLimit) {
  const state = {};
  const emitted = [];
  return {
    ...source.methods,
    pollLimit,
    emitted,
    db: {
      get: (key) => structuredClone(state[key]),
      set(key, value) {
        state[key] = JSON.parse(JSON.stringify(value));
      },
    },
    $emit(row, metadata) {
      assert.equal(metadata.id, row.accession_number);
      assert.equal(metadata.ts, Date.parse(row.filed_date));
      assert.ok(metadata.summary);
      emitted.push(metadata.id);
    },
  };
}

function setupFeed(t, count, beforeRead) {
  t.mock.method(Date, "now", () => Date.parse("2026-12-27T18:00:00Z"));
  const source = sourceContext(paid);
  const rows = filings(count, "old").map((row, i) => ({
    ...row,
    accession_number: `0001234567-26-${String(i).padStart(6, "0")}`,
    ingested_at: "2026-12-24T00:00:00Z",
  }));
  let reads = 0;
  let calls;
  source.formdRadar = {
    searchFilings({
      offset, limit,
    }) {
      assert.ok(++calls <= 5);
      assert.equal(limit, 100);
      beforeRead(++reads, offset);
      return {
        filings: rows.slice(offset, offset + limit),
      };
    },
  };
  return {
    source,
    rows,
    async poll() {
      calls = 0;
      await paid.run.call(source);
    },
  };
}

for (const count of [
  550,
  601,
]) {
  test(`setup keeps IDs from request six after deleting the first of ${count} rows`, async (t) => {
    const {
      source, rows, poll,
    } = setupFeed(t, count, (read, offset) => {
      if (read === 6) {
        assert.equal(offset, 499);
        assert.equal(rows[offset + 1].accession_number, "0001234567-26-000500");
      }
      if (read === 7) {
        rows.shift();
      }
    });
    const initial = rows.slice(0, 50)
      .map(filingEventId);
    const excluded = rows.slice(50)
      .map(filingEventId);
    await poll();
    assert.equal(source.db.get("checkpoint").scan.offset, 500);
    for (let i = 0; i < 5; i++) {
      await poll();
    }
    assert.deepEqual(source.emitted, initial);
    assert.deepEqual(new Set(source.db.get("checkpoint").suppressed), new Set(excluded));
    // An unobserved same-day ID is new after setup, even with an old ingestion time.
    const [fresh] = filings(1, "fresh");
    rows.unshift(fresh);
    await poll();
    assert.deepEqual(source.emitted, [
      ...initial,
      filingEventId(fresh),
    ]);
  });
}

test("a new filing in the overlap survives emission and request failures", async (t) => {
  let failRequest = false;
  const {
    source, rows, poll,
  } = setupFeed(t, 601, (read, offset) => {
    if (failRequest && offset !== 499) {
      throw new Error("request failed");
    }
  });
  await poll();
  const saved = source.db.get("checkpoint");
  const [fresh] = filings(1, "fresh");
  fresh.ingested_at = new Date(saved.scan.initialStart + 1000).toISOString();
  rows.splice(500, 0, fresh);
  const emit = source.$emit;
  source.$emit = async () => {
    throw new Error("receipt failed");
  };
  await assert.rejects(poll(), /receipt failed/);
  assert.deepEqual(source.db.get("checkpoint"), saved);
  source.$emit = emit;
  failRequest = true;
  await assert.rejects(poll(), /request failed/);
  assert.deepEqual(source.db.get("checkpoint"), saved);
  assert.equal(source.emitted.at(-1), filingEventId(fresh));
  failRequest = false;
  await poll();
  await poll();
  assert.deepEqual(source.emitted.slice(50), [
    filingEventId(fresh),
    filingEventId(fresh),
  ]);
  assert.equal(new Set(source.emitted).size, 51);
});

test("a filing inserted behind the paid offset is seen before advancing the date", async () => {
  const source = sourceContext(paid, 1);
  const rows = filings(1, "old");
  let calls;
  source.formdRadar = {
    searchFilings({
      limit, offset,
    }) {
      assert.ok(++calls <= 5);
      return {
        filings: rows.slice(offset, offset + limit),
      };
    },
  };
  const poll = async () => {
    calls = 0;
    await paid.run.call(source);
  };
  await poll();
  rows.unshift(...filings(3, "new", "2026-12-26"), ...filings(3, "same"));
  await poll();
  assert.equal(source.db.get("checkpoint").scan.offset, 5);
  rows.splice(3, 0, ...filings(1, "between", "2026-12-25"));
  for (let i = 0; i < 6; i++) {
    await poll();
    if (!source.emitted.includes("between0")) {
      assert.equal(source.db.get("checkpoint").date, "2026-12-24");
    }
  }
  assert.equal(source.db.get("checkpoint").date, "2026-12-26");
  assert.deepEqual(source.emitted.sort(), rows.map(filingEventId).sort());
});

test("empty setup, multiple paid pages and a rejected emission can be retried", async () => {
  const source = sourceContext(paid, 1);
  const rows = [];
  source.formdRadar = {
    searchFilings: ({ offset }) => ({
      filings: rows.slice(offset, offset + 1),
    }),
  };
  await paid.run.call(source);
  const saved = source.db.get("checkpoint");
  rows.push(...filings(2, "fresh"));
  await assert.rejects(paid.run.call({
    ...source,
    async $emit() {
      throw new Error("failed emission");
    },
  }), /failed emission/);
  assert.deepEqual(source.db.get("checkpoint"), saved);
  await paid.run.call(source);
  assert.deepEqual(source.emitted, rows.map(filingEventId));
});

test("the preview keeps skipped setup rows across rotation and emits all fresh rows", async (t) => {
  const source = sourceContext(preview, 60);
  const initial = filings(60, "initial");
  const fresh = filings(60, "fresh");
  let rows = initial;
  t.mock.method(formdRadar.methods, "getPreview", () => ({
    filings: rows,
  }));
  await preview.run.call(source);
  assert.equal(source.emitted.length, 50);
  source.emitted.length = 0;
  rows = fresh;
  await preview.run.call(source);
  rows = initial;
  await preview.run.call(source);
  assert.deepEqual(source.emitted, fresh.map(filingEventId));
});

test("CSV comments and blank lines inside quoted values survive parsing", () => {
  for (const newline of [
    "\n",
    "\r\n",
  ]) {
    const name = `  Acme, "One"${newline}# Research${newline}${newline}Labs  `;
    const csv = [
      "\uFEFF# comment with an unmatched \"",
      "company_name,state,total_amount_sold_usd,exemptions",
      `"${name.replaceAll("\"", "\"\"")}",CA,0,06b;06c`,
      "# end",
    ].join(newline);
    assert.deepEqual(parseFilingCsv(csv), [
      {
        company_name: name,
        state: "CA",
        total_amount_sold_usd: 0,
        exemptions: [
          "06b",
          "06c",
        ],
      },
    ]);
  }
});
