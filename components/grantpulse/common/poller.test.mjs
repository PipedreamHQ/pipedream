// Run offline with Node 22.15+ using node --test components/grantpulse/common/poller.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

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
    count, index, afterRequests = 5,
  } of [
    {
      count: 997,
      index: 798,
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
      index: 199,
      afterRequests: 1,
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
  ]) {
    test(`${name} delivers an insertion at index ${index} of ${count} grants`, async () => {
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
      const emitted = [];
      const state = {};
      const observed = new Set();
      let requests = 0;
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
              const left = rows[index - 1];
              assert.ok(observed.has(left.id) && observed.has(rows[index].id));
              rows.splice(index, 0, {
                ...left,
                id: "380000",
                title: left.title + "X",
              });
            }
            return response;
          },
          $emit(row, metadata) {
            assert.equal(metadata.id, row.id);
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
      for (let i = 0; i < 8; i++) {
        await poll();
      }
      assert.deepEqual(emitted.slice(50), [
        "380000",
      ]);
      assert.deepEqual(new Set(state.scan.baselineIds), new Set(originalIds));
    });
  }
}
hooks.deregister();
