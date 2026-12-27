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
