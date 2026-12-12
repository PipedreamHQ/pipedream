import assert from "node:assert/strict";
import { test } from "node:test";
import action from "./add-item-to-cart.mjs";

const CATALOG_ITEM_ID = "a".repeat(32);
const ITEM_GUID = "b".repeat(32);

function exportProbe() {
  return {
    export() {},
  };
}

test("adds to a named cart with a reserved item GUID and returns its identity", async () => {
  const context = {
    ...action,
    catalogItemSysId: CATALOG_ITEM_ID,
    quantity: 1,
    variables: {},
    cartName: "cart_plan_42",
    itemGuid: ITEM_GUID,
    servicenow: {
      async addItemToCart({ data }) {
        assert.equal(data.sysparm_cart_name, "cart_plan_42");
        assert.equal(data.sysparm_item_guid, ITEM_GUID);
        return {
          cart_id: "cart_plan_42",
          items: [
            {
              cart_item_id: ITEM_GUID,
              catalog_item_id: CATALOG_ITEM_ID,
            },
          ],
        };
      },
      async getCart() {
        assert.fail("the default cart cannot verify a named cart line");
      },
    },
  };

  const result = await action.run.call(context, {
    $: exportProbe(),
  });

  assert.equal(result.cart_item_id, ITEM_GUID);
});

test("fails closed when the named-cart response omits the reserved item GUID", async () => {
  const context = {
    ...action,
    catalogItemSysId: CATALOG_ITEM_ID,
    quantity: 1,
    variables: {},
    cartName: "cart_plan_42",
    itemGuid: ITEM_GUID,
    servicenow: {
      async addItemToCart() {
        return {
          cart_id: "cart_plan_42",
          items: [
            {
              cart_item_id: "c".repeat(32),
              catalog_item_id: CATALOG_ITEM_ID,
            },
          ],
        };
      },
    },
  };

  await assert.rejects(
    action.run.call(context, {
      $: exportProbe(),
    }),
    /did not honor the reserved item GUID/,
  );
});

test("keeps named-cart behavior backward compatible without a reserved GUID", async () => {
  const actualId = "d".repeat(32);
  const context = {
    ...action,
    catalogItemSysId: CATALOG_ITEM_ID,
    quantity: 1,
    variables: {},
    cartName: "cart_plan_42",
    servicenow: {
      async addItemToCart({ data }) {
        assert.equal(data.sysparm_item_guid, undefined);
        return {
          cart_id: "cart_plan_42",
          items: [
            {
              cart_item_id: actualId,
              catalog_item_id: CATALOG_ITEM_ID,
            },
          ],
        };
      },
      async getCart() {
        assert.fail("the default cart cannot identify a named cart line");
      },
    },
  };

  const result = await action.run.call(context, {
    $: exportProbe(),
  });

  assert.equal(result.cart_item_id, actualId);
});

test("does not choose between ambiguous named-cart lines or query the default cart", async () => {
  const context = {
    ...action,
    catalogItemSysId: CATALOG_ITEM_ID,
    quantity: 1,
    variables: {},
    cartName: "cart_plan_42",
    servicenow: {
      async addItemToCart() {
        return {
          cart_id: "cart_plan_42",
          items: [
            {
              cart_item_id: "c".repeat(32),
              catalog_item_id: CATALOG_ITEM_ID,
            },
            {
              cart_item_id: "d".repeat(32),
              catalog_item_id: CATALOG_ITEM_ID,
            },
          ],
        };
      },
      async getCart() {
        assert.fail("the default cart cannot identify a named cart line");
      },
    },
  };

  const result = await action.run.call(context, {
    $: exportProbe(),
  });

  assert.equal(result.cart_item_id, undefined);
});

test("returns the new default-cart line instead of an existing matching line", async () => {
  const existingId = "c".repeat(32);
  const newId = "d".repeat(32);
  let getCartCalls = 0;
  const context = {
    ...action,
    catalogItemSysId: CATALOG_ITEM_ID,
    quantity: 1,
    variables: {},
    servicenow: {
      async addItemToCart() {
        return {
          cart_id: "default",
        };
      },
      async getCart() {
        getCartCalls += 1;
        return {
          items: getCartCalls === 1
            ? [
              {
                cart_item_id: existingId,
                catalog_item_id: CATALOG_ITEM_ID,
              },
            ]
            : [
              {
                cart_item_id: existingId,
                catalog_item_id: CATALOG_ITEM_ID,
              },
              {
                cart_item_id: newId,
                catalog_item_id: CATALOG_ITEM_ID,
              },
            ],
        };
      },
    },
  };

  const result = await action.run.call(context, {
    $: exportProbe(),
  });

  assert.equal(result.cart_item_id, newId);
  assert.equal(getCartCalls, 2);
});

test("does not attribute ambiguous concurrent default-cart lines to this add", async () => {
  const firstConcurrentId = "c".repeat(32);
  const secondConcurrentId = "d".repeat(32);
  let getCartCalls = 0;
  const context = {
    ...action,
    catalogItemSysId: CATALOG_ITEM_ID,
    quantity: 1,
    variables: {},
    servicenow: {
      async addItemToCart() {
        return {
          cart_id: "default",
        };
      },
      async getCart() {
        getCartCalls += 1;
        return {
          items: getCartCalls === 1
            ? []
            : [
              {
                cart_item_id: firstConcurrentId,
                catalog_item_id: CATALOG_ITEM_ID,
              },
              {
                cart_item_id: secondConcurrentId,
                catalog_item_id: CATALOG_ITEM_ID,
              },
            ],
        };
      },
    },
  };

  const result = await action.run.call(context, {
    $: exportProbe(),
  });

  assert.equal(result.cart_item_id, undefined);
  assert.equal(getCartCalls, 2);
});

test("rejects a reserved item GUID that already exists in the default cart", async () => {
  let addCalled = false;
  const context = {
    ...action,
    catalogItemSysId: CATALOG_ITEM_ID,
    quantity: 1,
    variables: {},
    itemGuid: ITEM_GUID,
    servicenow: {
      async addItemToCart() {
        addCalled = true;
        return {};
      },
      async getCart() {
        return {
          items: [
            {
              cart_item_id: ITEM_GUID,
              catalog_item_id: CATALOG_ITEM_ID,
            },
          ],
        };
      },
    },
  };

  await assert.rejects(
    action.run.call(context, {
      $: exportProbe(),
    }),
    /already exists in the cart/,
  );
  assert.equal(addCalled, false);
});
