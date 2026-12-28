// Run offline with Node 22.15+ using node --test components/grantpulse/common/poller.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import {
  grantSetupBounds,
  initialGrantMatch,
} from "./utils.mjs";

const platform = `
  export const DEFAULT_POLLING_SOURCE_TIMER_INTERVAL = 900;
  export class ConfigurationError extends Error {}
  export const axios = (context, request) => context.search(request.params);
`;
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "@pipedream/platform") {
      return {
        shortCircuit: true,
        url: "data:text/javascript," + encodeURIComponent(platform),
      };
    }
    return next(specifier, context);
  },
});

for (const name of [
  "new-grants",
  "new-closing-soon-grants",
]) {
  const { default: source } = await import(`../sources/${name}/${name}.mjs`);
  for (const {
    count, width = 200, laterWidth = width, edit, insertAfter, insertAgain, burst,
    withdrawAfter, withdrawAt, withdrawCount = 1, split, append,
    moveAt = 1, from = width - 1, to = width, arrivalAt,
  } of [
    // A previously read grant other than the anchor moves past unread
    // originals. Include short pages and joins on either side of the sample.
    {
      count: 201,
      edit: "date",
      from: 198,
    },
    ...[
      1001,
      1195,
      1196,
    ].map((count) => ({
      count,
      edit: "date",
      moveAt: 5,
      from: 795,
      to: count - 201,
    })),
    // A real arrival on either side of the edited grant. Older writes
    // fill the initial count even though the skipped range alone cannot.
    ...[
      800,
      801,
    ].map((arrivalAt) => ({
      count: 1001,
      edit: "date",
      moveAt: 5,
      from: 752,
      to: 800,
      arrivalAt,
    })),
    // The edit also exposes an insertion between two sampled grants.
    {
      count: 1100,
      edit: "title",
      moveAt: 5,
      from: 734,
      to: 874,
      split: 3,
    },
    // A longer list need not have shifted the sampled tail.
    {
      count: 1001,
      append: true,
    },
    // Drop the sample anchor or the last IDs of a shorter extension.
    {
      count: 1001,
      insertAfter: 1,
      withdrawAfter: 2,
      withdrawAt: 999,
    },
    {
      count: 1001,
      laterWidth: 90,
      withdrawAfter: 3,
      withdrawAt: 979,
      withdrawCount: 2,
    },
    // A second burst moves the sample past a page of previously unread
    // grants. Lose a neighbor on that page before the prefix catches up.
    ...[
      {
        withdrawAt: 600,
      },
      {
        withdrawAt: 795,
        withdrawCount: 2,
        split: 201,
      },
      {
        withdrawAt: 798,
        split: 401,
      },
    ].map((scenario) => ({
      count: 1001,
      insertAfter: 1,
      withdrawAfter: 5,
      ...scenario,
    })),
    // Split the last observed pair of a short or resumed extension.
    {
      count: 1001,
      laterWidth: 99,
      insertAfter: 3,
      burst: 2,
    },
    {
      count: 1001,
      insertAfter: 1,
      burst: 401,
      insertAgain: 5,
    },
    // The sample straddles the prefix or ends entirely inside it.
    ...[
      603,
      803,
    ].map((size) => ({
      count: 1001,
      insertAfter: 1,
      burst: size,
    })),
    {
      count: 201,
      insertAfter: 1,
    },
    {
      count: 996,
      insertAfter: 1,
      insertAgain: 5,
    },
    {
      count: 201,
      width: 41,
      insertAfter: 1,
    },
    {
      count: 202,
      width: 41,
      laterWidth: 17,
    },
    {
      count: 202,
      width: 41,
      laterWidth: 17,
      insertAfter: 1,
    },
    {
      count: 201,
      edit: "date",
    },
    {
      count: 400,
      edit: "date",
      insertAfter: 2,
    },
    {
      count: 996,
      edit: "title",
      insertAfter: 2,
    },
  ]) {
    const change = edit
      ? `${edit} at ${from}, arrival at ${arrivalAt ?? "none"}`
      : "none";
    const scenario = withdrawAfter
      ? `${withdrawCount} withdrawn at ${withdrawAt} after request ${withdrawAfter}`
      : burst
        ? `${burst} arrivals during tail repair`
        : `${count} originals, widths ${width}/${laterWidth}, edit ${change}, insert after ${insertAfter ?? "none"}`;
    test(`${name} reconciles setup with ${scenario}`, async () => {
      const original = Array.from({
        length: count,
      }, (_, i) => ({
        id: String(360000 + i),
        title: `Grant ${360000 + i}`,
        open_date: i <= to
          ? "2026-12-24"
          : "2026-12-22",
        close_date: i <= to
          ? "2026-12-29"
          : "2026-12-31",
      }));
      if (arrivalAt) {
        for (const [index, row] of original.entries()) {
          row.updated_at = index
            ? "2026-12-27T00:00:00Z"
            : "2026-12-28T01:00:00Z";
          row.days_until_close = index <= to
            ? 1
            : 3;
        }
      }
      const rows = original.slice();
      const arrivals = [];
      const returned = new Set();
      const emitted = [];
      const state = {};
      let requests = 0;
      function insertBefore(right, size) {
        const left = rows[rows.indexOf(right) - 1];
        for (let i = 0; i < size; i++) {
          const arrival = {
            ...left,
            id: String(380000 + arrivals.length),
            title: left.title + "X" + String(i).padStart(4, "0"),
          };
          arrivals.push(arrival);
          rows.splice(rows.indexOf(right), 0, arrival);
        }
      }
      async function poll() {
        let calls = 0;
        await source.run.call({
          ...source.methods,
          db: {
            get: (key) => structuredClone(state[key]),
            set(key, value) {
              state[key] = JSON.parse(JSON.stringify(value));
            },
          },
          search({
            offset, limit, sort,
          }) {
            assert.ok(++calls <= 5);
            assert.equal(limit, 200);
            const items = rows.slice(offset, offset + (requests
              ? laterWidth
              : width));
            items.forEach((row) => returned.add(row.id));
            const total = rows.length;
            if (++requests === moveAt && edit) {
              assert.ok(returned.has(rows[from].id));
              const moved = {
                ...rows.splice(from, 1)[0],
              };
              if (edit === "title") {
                moved.title = rows[to - 1].title + "X";
              } else if (sort === "newest") {
                moved.open_date = "2026-12-23";
              } else {
                moved.close_date = "2026-12-30";
              }
              rows.splice(to, 0, moved);
              if (arrivalAt) {
                moved.updated_at = "2026-12-28T01:15:00Z";
                moved.days_until_close = sort === "newest"
                  ? 1
                  : 2;
                insertBefore(rows[arrivalAt], 1);
                arrivals[0].updated_at = moved.updated_at;
                arrivals[0].id = "001";
              }
              if (split) {
                insertBefore(original[count - 190], split);
              }
            }
            if (requests === 1 && append) {
              const row = {
                ...original.at(-1),
                id: "appended",
                title: "Last",
              };
              rows.push(row);
              arrivals.push(row);
            }
            if (requests === insertAfter || requests === insertAgain) {
              insertBefore(items.at(-1), burst && requests === insertAgain
                ? 2
                : burst ?? 1);
            }
            if (withdrawAfter === 5 && requests === 2) {
              insertBefore(original[199], 201);
            }
            if (requests === withdrawAfter) {
              const right = original[withdrawAt];
              if (split) {
                insertBefore(right, split);
              }
              for (const row of rows.splice(rows.indexOf(right), withdrawCount)) {
                assert.ok(items.includes(row));
              }
            }
            return {
              items,
              total,
            };
          },
          $emit(row) {
            emitted.push(row);
          },
        });
      }

      await poll();
      if (withdrawAfter === 3) {
        // The last survivor and the rest of the suffix span two polls.
        assert.deepEqual(state.scan.repair.suffix, original.slice(981, 983).map((row) => row.id));
      }
      if (burst && insertAgain) {
        assert.ok(state.scan.repair);
        assert.equal(state.scan.endIds.at(-1), original.at(-2).id);
      }
      if (count === 996 || width === 41) {
        assert.equal(state.scan.setupTotal, count);
        assert.equal(state.scan.tailIds.length, laterWidth === width
          ? 0
          : laterWidth);
      }
      for (let i = 0; i < 5 && !state.scan.initialized; i++) {
        await poll();
      }
      assert.ok(state.scan.initialized);
      assert.deepEqual(emitted, original.slice(0, 50));
      assert.deepEqual(new Set(state.scan.baselineIds), new Set(original.map(({ id }) => id)));
      const pending = new Map(state.scan.observed);
      const fetched = arrivals.filter((row) => returned.has(row.id));
      assert.deepEqual(new Set(pending.values()), new Set(fetched));
      if (!burst && !withdrawAfter) {
        assert.deepEqual(Array.from(pending.values()), arrivals);
        for (const row of arrivals) {
          rows.splice(rows.indexOf(row), 1);
        }
      }
      for (let i = 0; i < 6; i++) {
        await poll();
      }
      assert.deepEqual(emitted.slice(50), arrivals);
    });
  }

  // Sort again after each write, as GrantStore does. IDs have no relation
  // to arrival time or to the position of a grant in either search.
  for (const {
    count, insert = [], move, close, withdraw, burst, olderBatches,
  } of [
    // The first page may be older than every write in the unread gap.
    {
      count: 998,
      insert: [
        796,
      ],
      olderBatches: true,
    },
    {
      count: 1195,
      move: 795,
      close: 900,
      olderBatches: true,
    },
    {
      count: 2200,
      insert: [
        850,
      ],
    },
    {
      count: 1992,
      insert: [
        1650,
      ],
      withdraw: true,
    },
    {
      count: 3200,
      insert: [
        996,
        1900,
      ],
      close: 590,
      withdraw: true,
    },
    {
      count: 3200,
      insert: [
        1100,
      ],
      burst: 310,
    },
    ...[
      900, // An unread original leaves a hole in the initial count.
      796, // Losing the anchor hides another original until live polling.
    ].map((close) => ({
      count: 1195,
      move: 795,
      close,
    })),
    {
      count: 1195,
      move: 795,
      close: 796,
      withdraw: true,
      insert: [
        850,
      ],
    },
  ]) {
    const scenario = `${count} grants, inserts after [${insert}], closure at ${close ?? "none"}`;
    const batch = olderBatches
      ? " in older batches"
      : "";
    test(`${name} preserves setup membership across polls with ${scenario}${batch}`, async () => {
      const closing = name === "new-closing-soon-grants";
      const initial = Array.from({
        length: count,
      }, (_, i) => ({
        id: String(300000 + (197 * i) % 10007),
        title: `Grant ${300000 + i}`,
        open_date: i < count - 200
          ? "2026-12-24"
          : "2026-12-22",
        close_date: i < count - 200
          ? "2026-12-29"
          : "2026-12-31",
        days_until_close: i < count - 200
          ? 1
          : 3,
        updated_at: i
          ? "2026-12-27T00:00:00Z"
          : "2026-12-28T01:00:00Z",
      }));
      if (olderBatches) {
        for (const [index, row] of initial.entries()) {
          row.updated_at = index < 200
            ? "2026-12-25T00:00:00Z"
            : "2026-12-26T00:00:00Z";
        }
      }
      const rows = new Map(initial.map((row) => [
        row.id,
        row,
      ]));
      const batches = insert.map((at, index) => ({
        ...initial[at],
        id: index
          ? "999999"
          : "001",
        title: initial[at].title + " A",
        updated_at: index
          ? "2026-12-28T01:30:00Z"
          : "2026-12-28T01:15:00Z",
      }));
      const arrivals = burst
        ? Array.from({
          length: burst,
        }, (_, i) => ({
          ...batches[0],
          id: `new-${i}`,
          title: batches[0].title + String(i).padStart(3, "0"),
        }))
        : batches;
      const sent = [];
      const read = new Set();
      let state;
      let passes = 0;
      for (let poll = 1; passes < 2; poll++) {
        assert.ok(poll <= 15);
        const live = state?.initialized;
        const results = Array.from(rows.values()).sort((a, b) => (closing
          ? a.close_date.localeCompare(b.close_date)
          : b.open_date.localeCompare(a.open_date)) || a.title.localeCompare(b.title));
        let calls = 0;
        await source.run.call({
          ...source.methods,
          days: 14,
          db: {
            get: (key) => key === "scan" && state,
            set(key, value) {
              assert.equal(key, "scan");
              state = JSON.parse(JSON.stringify(value));
            },
          },
          search({
            offset, limit, sort,
          }) {
            assert.ok(++calls <= 5);
            assert.equal(limit, 200);
            assert.equal(sort, closing
              ? "close_date"
              : "newest");
            const items = results.slice(offset, offset + limit);
            items.forEach((row) => read.add(row.id));
            return {
              total: results.length,
              items,
            };
          },
          $emit(row) {
            sent.push(row);
          },
        });
        assert.ok(state.baselineIds.length <= count);
        assert.ok(state.seenIds.length <= 2000);
        if (!live) {
          assert.deepEqual(sent, initial.slice(0, 50));
          if (poll === 1) {
            if (close !== undefined) {
              rows.delete(initial[close].id);
            }
            if (move !== undefined) {
              const row = initial[move];
              rows.set(row.id, {
                ...row,
                ...closing
                  ? {
                    close_date: "2026-12-30",
                    days_until_close: 2,
                  }
                  : {
                    open_date: "2026-12-23",
                  },
                updated_at: "2026-12-28T01:15:00Z",
              });
            }
          }
          if (batches[poll - 1]) {
            assert.ok(!state.initialized);
            if (burst) {
              arrivals.forEach((row) => rows.set(row.id, row));
            } else {
              const row = batches[poll - 1];
              rows.set(row.id, row);
            }
          }
          if ((state.initialized && withdraw) || (burst && poll === 2)) {
            for (const row of arrivals) {
              assert.ok(read.has(row.id));
              rows.delete(row.id);
            }
          }
        } else if (!state.pendingIds) {
          passes++;
        }
      }
      assert.deepEqual(sent.slice(50), arrivals);
      assert.equal(state.provisionalRows, undefined);
      const old = initial.filter((row) => read.has(row.id));
      assert.deepEqual(new Set(state.baselineIds), new Set(old.map((row) => row.id)));
    });
  }

  for (const {
    remove, at, size, keep, rewind = false,
  } of [
    // The sample probe starts inside the later insertion. Both sides
    // of the original pair survive, even when the insertion spans polls.
    {
      remove: 599,
      at: 798,
      size: 3,
      keep: 205,
    },
    {
      remove: 599,
      at: 700,
      size: 401,
      rewind: true,
      keep: 605,
    },
    // Losing the left or right separator exposes more candidates than
    // there are slots. Do not flush this ambiguous interval on withdrawal.
    {
      remove: 199,
      at: 199,
      size: 0,
      keep: 0,
    },
    {
      remove: 599,
      at: 600,
      size: 201,
      keep: 202,
    },
  ]) {
    test(`${name} withdraws setup arrivals at ${at} after losing ${remove}`, async () => {
      const original = Array.from({
        length: 1001,
      }, (_, i) => ({
        id: String(360000 + i),
        title: `Grant ${360000 + i}`,
        open_date: "2026-12-24",
        close_date: "2026-12-29",
      }));
      const rows = original.slice();
      const arrivals = [];
      const emitted = [];
      const returned = new Set();
      let scan;
      let requests = 0;
      function insert(index, count, label) {
        const left = original[index - 1];
        const right = original[index];
        assert.ok(returned.has(left) && returned.has(right));
        const batch = Array.from({
          length: count,
        }, (_, i) => ({
          ...left,
          id: label + i,
          title: left.title + label + String(i).padStart(4, "0"),
        }));
        rows.splice(rows.indexOf(right), 0, ...batch);
        arrivals.push(...batch);
      }
      async function poll() {
        let calls = 0;
        await source.run.call({
          ...source.methods,
          db: {
            get: (key) => key === "scan" && scan,
            set(key, value) {
              scan = JSON.parse(JSON.stringify(value));
              assert.ok(scan.baselineIds.length <= original.length);
            },
          },
          search({
            limit, offset,
          }) {
            assert.equal(limit, 200);
            assert.ok(++calls <= 5);
            const items = rows.slice(offset, offset + limit);
            const total = rows.length;
            items.forEach((row) => returned.add(row));
            if (++requests === 1) {
              insert(199, 1, "Y");
            } else if (requests === 2) {
              insert(199, 201, "X");
            } else if (requests === 5) {
              insert(at, size, "Z");
              rows.splice(rows.indexOf(original[remove]), 1);
              if (rewind) {
                insert(900, 2, "T");
              }
            } else if (rewind && offset === 399) {
              // Force an unjoined page. Two originals seen only there
              // disappear before the rewind rejoins the prefix.
              rows.splice(rows.indexOf(original[395]), 1);
            } else if (rewind && offset === 598) {
              for (const index of [
                500,
                530,
              ]) {
                assert.ok(items.includes(original[index]));
                rows.splice(rows.indexOf(original[index]), 1);
              }
            }
            return {
              items,
              total,
            };
          },
          $emit(row) {
            emitted.push(row);
          },
        });
      }
      for (let i = 0; !scan?.initialized && i < 10; i++) {
        await poll();
      }
      assert.ok(scan.initialized);
      assert.deepEqual(emitted, original.slice(0, 50));
      const saved = new Map(scan.observed);
      const known = original.filter((row) => !rewind || (row !== original[500] && row !== original[530]));
      assert.deepEqual(new Set(scan.baselineIds), new Set(known.map((row) => row.id)));
      assert.ok(arrivals.slice(0, keep).every((row) => returned.has(row)));
      assert.deepEqual(new Set(saved.values()), new Set(arrivals.slice(0, keep)));
      rows.length = 0;
      await poll();
      await poll();
      assert.deepEqual(emitted.slice(50), Array.from(saved.values()));
    });
  }

  for (const drop of [
    6,
    650,
  ]) {
    test(`${name} retains live rows withdrawn during a rewind after ${drop} expirations`, async () => {
      const state = {};
      const emitted = [];
      const rows = [];
      let withdraw;
      async function poll() {
        let requests = 0;
        await source.run.call({
          ...source.methods,
          db: {
            get: (key) => structuredClone(state[key]),
            set(key, value) {
              state[key] = JSON.parse(JSON.stringify(value));
            },
          },
          search({
            offset, limit,
          }) {
            assert.ok(++requests <= 5);
            assert.equal(limit, 200);
            const response = {
              items: rows.slice(offset, offset + limit),
              total: rows.length,
            };
            if (withdraw) {
              assert.ok(response.items.includes(withdraw));
              rows.splice(rows.indexOf(withdraw), 1);
              withdraw = undefined;
            }
            return response;
          },
          $emit(row, metadata) {
            assert.equal(metadata.id, row.id);
            emitted.push(row.id);
          },
        });
      }

      await poll();
      const grants = Array.from({
        length: drop === 6
          ? 1002
          : 2500,
      }, (_, i) => ({
        id: String(360000 + i),
        title: `Grant ${360000 + i}`,
      }));
      rows.push(...grants);
      await poll();
      assert.equal(emitted.length, 996);
      rows.splice(0, drop);
      withdraw = rows[state.scan.offset];
      await poll();
      for (let i = 0; i < 6; i++) {
        await poll();
      }
      assert.equal(emitted.length, grants.length);
      assert.deepEqual(new Set(emitted), new Set(grants.map(({ id }) => id)));
    });
  }

  for (const {
    count,
    index,
    indices = [
      index,
    ],
    afterRequests = 5,
    moveAnchor = false,
    tailArrivals = 0,
    tailAfter = 2,
    remove = 0,
    removeAt = count - 48,
    withdrawTail = false,
    withdrawAfterResume = false,
  } of [
    {
      count: 997,
      index: 798,
    },
    ...[
      {
        count: 997,
        withdrawTail: true,
        indices: [
          794,
          795,
        ],
      },
      {
        count: 998,
        indices: [
          795,
          795,
        ],
      },
      {
        count: 1200,
        indices: [
          ...Array(200).fill(794),
          ...Array(201).fill(795),
          1001,
        ],
      },
    ].map((scenario) => ({
      ...scenario,
      remove: 1,
      removeAt: 796,
    })),
    {
      count: 998,
      indices: [
        796,
        900,
      ],
    },
    {
      count: 998,
      indices: [
        799,
        900,
      ],
      moveAnchor: true,
    },
    {
      count: 998,
      indices: [
        ...Array(201).fill(796),
        900,
      ],
    },
    {
      count: 1001,
      index: 802,
    },
    {
      count: 1001,
      index: 796,
    },
    {
      count: 1001,
      indices: [
        796,
        900,
      ],
      withdrawAfterResume: true,
    },
    {
      count: 2200,
      index: 796,
      withdrawAfterResume: true,
    },
    ...[
      { tailArrivals: 0 },
      { tailArrivals: 1 },
      { tailArrivals: 2 },
      { tailArrivals: 401 },
      {
        remove: 1,
        removeAt: 3,
      },
      {
        indices: [
          199,
          199,
        ],
        remove: 1,
        removeAt: 3,
      },
      {
        tailArrivals: 1,
        tailAfter: 4,
      },
      {
        tailArrivals: 1,
        remove: 3,
      },
    ].map((scenario) => ({
      count: 1001,
      index: 199,
      afterRequests: 1,
      ...scenario,
    })),
    {
      count: 998,
      indices: [
        796,
        796,
      ],
      remove: 1,
    },
    {
      count: 1993,
      indices: Array(200).fill(1791),
      afterRequests: 10,
      remove: 1,
    },
    {
      count: 1993,
      index: 796,
      afterRequests: 10,
    },
    {
      count: 1993,
      index: 1791,
      afterRequests: 10,
    },
    {
      count: 1993,
      indices: [
        2,
        1791,
        1791,
        1794,
        1900,
      ],
      afterRequests: 10,
    },
  ]) {
    const positions = Array.from(new Set(indices)).join(", ");
    let scenario = `${indices.length} at ${positions} of ${count} grants`;
    if (tailArrivals) {
      scenario += `, ${tailArrivals} in tail after request ${tailAfter}`;
    }
    if (remove) {
      scenario += `, ${remove} removed at ${removeAt}`;
    }
    if (withdrawAfterResume) {
      scenario += ", withdrawn after the second setup poll";
    }
    test(`${name} delivers ${scenario}`, async () => {
      const rows = Array.from({
        length: count,
      }, (_, i) => ({
        id: String(360000 + i),
        title: "A" + String(i).padStart(5, "0"),
        open_date: "2026-12-24",
        updated_at: "2026-12-24T10:00:00Z",
        close_date: "2026-12-29",
      }));
      const originalIds = rows.map(({ id }) => id);
      const arrivals = indices.map((_, i) => String(380000 + i));
      const withdrawn = new Map();
      const emitted = [];
      const state = {};
      const observed = new Set();
      let requests = 0;
      let tail;
      const poll = async () => {
        const offsets = [];
        await source.run.call({
          ...source.methods,
          db: {
            get: (key) => structuredClone(state[key]),
            set(key, value) {
              state[key] = JSON.parse(JSON.stringify(value));
            },
          },
          search({
            offset, limit, sort,
          }) {
            offsets.push(offset);
            assert.ok(offsets.length <= 5);
            assert.equal(limit, 200);
            assert.equal(sort, name === "new-grants"
              ? "newest"
              : "close_date");
            const response = {
              items: rows.slice(offset, offset + limit),
              total: rows.length,
            };
            response.items.forEach(({ id }) => observed.add(id));
            if (++requests === afterRequests) {
              if (moveAnchor) {
                // A title change moves the saved anchor past an unread old ID.
                const anchor = rows.splice(offset + limit - 1, 1)[0];
                rows.splice(offset + limit, 0, {
                  ...anchor,
                  title: rows[offset + limit - 1].title + "X",
                });
              }
              for (let i = indices.length - 1; i >= 0; i--) {
                const position = indices[i];
                const left = rows[position - 1];
                assert.ok(observed.has(left.id) && observed.has(originalIds[position]));
                rows.splice(position, 0, {
                  ...left,
                  id: arrivals[i],
                  title: left.title + "X" + arrivals[i],
                });
              }
            }
            if (requests === 2) {
              tail = response.items;
              if (withdrawTail) {
                rows.splice(rows.indexOf(tail.at(-2)), 1);
              }
            }
            if (requests === tailAfter && tailArrivals) {
              // Split the last saved pair before or during reconciliation.
              const left = tail.at(-2);
              const right = tail.at(-1);
              for (let i = 0; i < tailArrivals; i++) {
                const id = String(380000 + arrivals.length);
                arrivals.push(id);
                rows.splice(rows.indexOf(right), 0, {
                  ...left,
                  id,
                  title: left.title + "X" + id,
                });
              }
            }
            if (remove && requests === Math.max(afterRequests, 2)) {
              const start = rows.findIndex(({ id }) => id === originalIds[removeAt]);
              assert.ok(start >= 0);
              for (const row of rows.splice(start, remove)) {
                assert.ok(observed.has(row.id));
              }
            }
            return response;
          },
          $emit(row, metadata) {
            assert.equal(metadata.id, row.id);
            if (withdrawn.has(row.id)) {
              assert.deepEqual(row, withdrawn.get(row.id));
            }
            emitted.push(metadata.id);
          },
        });
        return offsets;
      };

      const firstOffsets = await poll();
      if (afterRequests >= 5) {
        assert.deepEqual(firstOffsets, [
          0,
          count - 200,
          199,
          398,
          597,
        ]);
        const saved = new Set(state.scan.baselineIds.concat(state.scan.tailIds ?? []));
        assert.equal(saved.size, 997);
        assert.deepEqual(saved, observed);
      }
      assert.deepEqual(emitted, originalIds.slice(0, 50));
      assert.equal(state.scan.initialized, count === 997);
      if (withdrawAfterResume) {
        await poll();
        assert.equal(state.scan.initialized, count === 1001);
        assert.equal(emitted.length, 50);
        for (const id of arrivals) {
          assert.ok(observed.has(id));
          const index = rows.findIndex((row) => row.id === id);
          assert.ok(index >= 0);
          withdrawn.set(id, rows.splice(index, 1)[0]);
        }
      }
      for (let i = 0; i < 8; i++) {
        await poll();
      }
      assert.ok(rows.every((row, i) => !i || rows[i - 1].title < row.title));
      assert.deepEqual(emitted.slice(50), arrivals);
      assert.deepEqual(new Set(state.scan.baselineIds), new Set(originalIds));
    });
  }
}

test("setup requires a strictly earlier write and a reliable server day for closing dates", () => {
  const row = {
    close_date: "2026-12-29",
    days_until_close: 1,
  };
  const first = [
    {
      close_date: "",
      days_until_close: null,
    },
    row,
  ];
  const bounds = grantSetupBounds(first, 14);
  assert.equal(bounds.updatedBefore, Date.parse("2026-12-27T10:00:00Z"));
  assert.equal(bounds.closeThrough, Date.parse("2027-01-11"));
  const match = (close_date, updated_at) => initialGrantMatch({
    close_date,
    updated_at,
  }, bounds);
  assert.equal(match("2027-01-11", "2026-12-27T09:59:59Z"), true);
  assert.equal(match("2027-01-12", "2026-12-27T09:59:59Z"), false);
  assert.equal(match("2027-01-12", "2026-12-27T10:00:00Z"), undefined);
  assert.equal(match("2027-01-12", "2026-12-29T01:00:00Z"), undefined);
  assert.equal(match("2027-01-12", "2026-12-27T09:00:00"), undefined);
  assert.equal(match("2027-01-12", undefined), undefined);
  assert.equal(match("2027-02-29", "2026-12-25T00:00:00Z"), undefined);
  assert.equal(match("", "2026-12-25T00:00:00Z"), undefined);
  assert.equal(grantSetupBounds([
    row,
    {
      ...row,
      days_until_close: 0,
    },
  ], 14), undefined);
  const undated = [
    {
      updated_at: "2026-12-26T10:00:00Z",
    },
  ];
  assert.equal(grantSetupBounds(undated, 14), undefined);
  assert.equal(grantSetupBounds(undated).updatedBefore, Date.parse(undated[0].updated_at));
});

for (const {
  count, entrants, withdraw,
} of [
  {
    count: 998,
    entrants: 1,
  },
  {
    count: 2200,
    entrants: 250,
  },
  {
    count: 2200,
    entrants: 250,
    withdraw: true,
  },
]) {
  const scenario = withdraw
    ? "withdrawn"
    : "active";
  test(`closing window delivers ${entrants} ${scenario} entrants after ${count} expirations`, async () => {
    const { default: source } = await import("../sources/new-closing-soon-grants/new-closing-soon-grants.mjs");
    const rows = (size, close_date, days_until_close) => Array.from({
      length: size,
    }, (_, i) => ({
      id: `${close_date}/${i}`,
      title: `Grant ${100000 + i}`,
      close_date,
      days_until_close,
      updated_at: "2026-12-26T00:00:00Z",
    }));
    const initial = rows(count, "2026-12-28", 0);
    const fresh = rows(entrants, "2027-01-12", 14);
    const sent = [];
    let state;
    let results = initial;
    let passes = 0;
    for (let poll = 1; passes < 2; poll++) {
      assert.ok(poll < 15);
      const live = state?.initialized;
      let calls = 0;
      await source.run.call({
        ...source.methods,
        days: 14,
        db: {
          get: (key) => key === "scan" && state,
          set(key, value) {
            state = JSON.parse(JSON.stringify(value));
          },
        },
        search({
          offset, limit, closing_within_days,
        }) {
          assert.ok(++calls <= 5);
          assert.equal(limit, 200);
          assert.equal(closing_within_days, 14);
          return {
            total: results.length,
            items: results.slice(offset, offset + limit),
          };
        },
        $emit(row) {
          sent.push(row.id);
        },
      });
      if (!live) {
        assert.deepEqual(sent, initial.slice(0, 50).map((row) => row.id));
        results = withdraw && state.initialized
          ? []
          : fresh;
      } else if (!state.pendingIds) {
        passes++;
      }
    }
    const ids = fresh.map((row) => row.id);
    assert.equal(sent.length, 50 + entrants);
    assert.deepEqual(new Set(sent.slice(50)), new Set(ids));
    assert.ok(ids.every((id) => !state.baselineIds.includes(id)));
  });
}
hooks.deregister();
