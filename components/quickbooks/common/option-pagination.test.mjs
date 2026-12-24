import assert from "node:assert/strict";
import test from "node:test";
import listCustomers from "../actions/list-customer-options/list-customer-options.mjs";
import quickbooks from "../quickbooks.app.mjs";

test("customer options advance by ten records from a one-based start position", async () => {
  const queries = [];
  const app = {
    ...quickbooks.methods,
    async query({ params }) {
      queries.push(params.query);
      return {
        QueryResponse: queries.length === 2
          ? {
            Customer: [
              {
                Id: "42",
                DisplayName: "Example",
              },
            ],
          }
          : {},
      };
    },
  };
  const $ = {
    export() {},
  };
  const getPage = (page) => listCustomers.run.call({
    quickbooks: app,
    page,
  }, {
    $,
  });

  await getPage(0);
  assert.deepEqual(await getPage(1), [
    {
      label: "Example",
      value: "42",
    },
  ]);
  assert.deepEqual(await getPage(2), []);
  assert.deepEqual(queries, [
    "select * from Customer startposition 1 maxresults 10",
    "select * from Customer startposition 11 maxresults 10",
    "select * from Customer startposition 21 maxresults 10",
  ]);
});
