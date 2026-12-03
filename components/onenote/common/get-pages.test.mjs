// Unit tests for the account-wide page scan in getPages (fail-fast section limit and time
// budget), with stubbed Graph calls. Run from the repository root:
// node --test components/onenote/common/get-pages.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import app from "../onenote.app.mjs";
import {
  MAX_SCAN_SECTIONS, SCAN_TIME_BUDGET_MS, THROTTLE_RETRY_DELAYS_MS,
} from "./constants.mjs";

const sectionLimitError = () => Object.assign(new Error("Request failed with status code 400"), {
  response: {
    status: 400,
    data: {
      error: {
        code: "20266",
      },
    },
  },
});

const throttleError = () => Object.assign(new Error("Request failed with status code 429"), {
  response: {
    status: 429,
  },
});

const sectionsOf = (n) => Array.from({
  length: n,
}, (_, i) => ({
  id: `s${i}`,
}));

// Builds `app.methods` with Graph stubbed out. `sections` is served from
// /me/onenote/sections (split across `sectionsPerPage` with @odata.nextLink continuations),
// and `onSectionPages` answers /me/onenote/sections/{id}/pages.
function setup({
  sections = [],
  sectionsPerPage = Infinity,
  accountWidePages = sectionLimitError,
  onSectionPages = () => ({
    value: [],
  }),
} = {}) {
  const requests = [];
  const sleeps = [];
  const ctx = {
    ...app.methods,
    async _sleep(ms) {
      sleeps.push(ms);
    },
    async _makeRequest({
      path, url,
    }) {
      requests.push(path || url);
      if (path === "/me/onenote/pages") throw accountWidePages();
      if (path === "/me/onenote/sections") {
        const next = sections.length > sectionsPerPage
          ? "next:1"
          : undefined;
        return {
          "value": sections.slice(0, sectionsPerPage),
          "@odata.nextLink": next,
        };
      }
      if (url?.startsWith("next:")) {
        const page = Number(url.split(":")[1]);
        const start = page * sectionsPerPage;
        const hasMore = sections.length > start + sectionsPerPage;
        return {
          "value": sections.slice(start, start + sectionsPerPage),
          "@odata.nextLink": hasMore
            ? `next:${page + 1}`
            : undefined,
        };
      }
      const match = path?.match(/^\/me\/onenote\/sections\/([^/]+)\/pages$/);
      if (match) return onSectionPages(match[1]);
      throw new Error(`unexpected request: ${path || url}`);
    },
  };
  const sectionPageRequests = () => requests.filter((r) => /\/pages$/.test(r) && r !== "/me/onenote/pages");
  return {
    ctx,
    requests,
    sleeps,
    sectionPageRequests,
  };
}

test("throws immediately when the account has more sections than the limit", async () => {
  const {
    ctx, sectionPageRequests,
  } = setup({
    sections: sectionsOf(MAX_SCAN_SECTIONS + 8),
  });

  await assert.rejects(() => ctx.getPages({
    $: {},
  }), (err) => {
    assert.match(err.message, new RegExp(`${MAX_SCAN_SECTIONS + 8} sections`));
    assert.match(err.message, /Search Sections/);
    assert.match(err.message, /`sectionId`/);
    return true;
  });
  assert.equal(sectionPageRequests().length, 0, "no per-section requests are made");
});

test("counts sections across continuation pages when applying the limit", async () => {
  const {
    ctx, sectionPageRequests,
  } = setup({
    sections: sectionsOf(MAX_SCAN_SECTIONS + 1),
    sectionsPerPage: 40,
  });

  await assert.rejects(() => ctx.getPages({
    $: {},
  }), new RegExp(`${MAX_SCAN_SECTIONS + 1} sections`));
  assert.equal(sectionPageRequests().length, 0);
});

test("still scans an account that is exactly at the limit", async () => {
  const {
    ctx, sectionPageRequests,
  } = setup({
    sections: sectionsOf(MAX_SCAN_SECTIONS),
  });

  const result = await ctx.getPages({
    $: {},
  });
  assert.deepEqual(result.value, []);
  assert.equal(sectionPageRequests().length, MAX_SCAN_SECTIONS);
});

test("merges, orders and slices pages across sections under the limit", async () => {
  const { ctx } = setup({
    sections: sectionsOf(3),
    onSectionPages: (id) => ({
      value: [
        {
          id: `${id}-new`,
          lastModifiedDateTime: id === "s1"
            ? "2026-03-01T00:00:00Z"
            : "2026-01-01T00:00:00Z",
        },
      ],
    }),
  });

  const result = await ctx.getPages({
    $: {},
    params: {
      "$top": 2,
    },
  });
  assert.equal(result.value.length, 2);
  assert.equal(result.value[0].id, "s1-new", "most recently modified page comes first");
});

test("aborts with the same guidance once the time budget is spent", async (t) => {
  let now = 1_000_000;
  t.mock.method(Date, "now", () => now);
  const {
    ctx, sectionPageRequests,
  } = setup({
    sections: sectionsOf(7),
    onSectionPages: () => {
      // Each batch of section requests takes longer than the whole budget.
      now += SCAN_TIME_BUDGET_MS + 1;
      return {
        value: [],
      };
    },
  });

  await assert.rejects(() => ctx.getPages({
    $: {},
  }), (err) => {
    assert.match(err.message, /took too long/);
    assert.match(err.message, /7 sections/);
    assert.match(err.message, /`sectionId`/);
    return true;
  });
  assert.ok(sectionPageRequests().length < 7, "stops before scanning every section");
});

test("does not sleep through a throttle backoff that would overrun the budget", async (t) => {
  let now = 1_000_000;
  t.mock.method(Date, "now", () => now);
  const {
    ctx, sleeps,
  } = setup({
    sections: sectionsOf(1),
    onSectionPages: () => {
      // Burn almost the whole budget, then get throttled: the next backoff can't fit.
      now += SCAN_TIME_BUDGET_MS - 500;
      throw throttleError();
    },
  });

  await assert.rejects(() => ctx.getPages({
    $: {},
  }), /took too long/);
  assert.deepEqual(sleeps, [], "gives up instead of sleeping");
});

test("retries throttled requests on the fixed schedule when budget remains", async () => {
  let calls = 0;
  const {
    ctx, sleeps,
  } = setup({
    sections: sectionsOf(1),
    onSectionPages: () => {
      calls += 1;
      if (calls <= 2) throw throttleError();
      return {
        value: [],
      };
    },
  });

  const result = await ctx.getPages({
    $: {},
  });
  assert.deepEqual(result.value, []);
  assert.deepEqual(sleeps, THROTTLE_RETRY_DELAYS_MS.slice(0, 2));
});

test("reports the rate limit once retries are exhausted within budget", async () => {
  const {
    ctx, sleeps,
  } = setup({
    sections: sectionsOf(1),
    onSectionPages: () => {
      throw throttleError();
    },
  });

  await assert.rejects(() => ctx.getPages({
    $: {},
  }), /rate limit reached/);
  assert.deepEqual(sleeps, THROTTLE_RETRY_DELAYS_MS);
});

test("sectionId skips the scan entirely", async () => {
  const {
    ctx, requests,
  } = setup({
    sections: sectionsOf(MAX_SCAN_SECTIONS + 50),
  });

  await ctx.getPages({
    $: {},
    sectionId: "s5",
  });
  assert.deepEqual(requests, [
    "/me/onenote/sections/s5/pages",
  ]);
});

test("allowFallback false surfaces the 20266 error without listing sections", async () => {
  const {
    ctx, requests,
  } = setup({
    sections: sectionsOf(MAX_SCAN_SECTIONS + 50),
  });

  await assert.rejects(() => ctx.getPages({
    $: {},
    allowFallback: false,
  }), (err) => err.response?.data?.error?.code === "20266");
  assert.deepEqual(requests, [
    "/me/onenote/pages",
  ]);
});

test("rethrows account-wide errors other than 20266 without scanning", async () => {
  const {
    ctx, requests,
  } = setup({
    sections: sectionsOf(3),
    accountWidePages: () => new Error("boom"),
  });

  await assert.rejects(() => ctx.getPages({
    $: {},
  }), /boom/);
  assert.deepEqual(requests, [
    "/me/onenote/pages",
  ]);
});
