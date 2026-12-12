import assert from "node:assert/strict";
import { test } from "node:test";
import { catalogCartItems } from "../../common/utils.mjs";
import action from "./add-item-to-cart.mjs";

const CATALOG_ITEM_ID = "a".repeat(32);
const ITEM_GUID = "b".repeat(32);

function exportProbe() {
  const calls = [];
  return {
    export(...args) {
      calls.push(args);
    },
    calls,
  };
}

test("finds cart item identities in ServiceNow recurring-price groups", () => {
  assert.deepEqual(
    catalogCartItems({
      none: {
        items: [
          {
            cart_item_id: ITEM_GUID,
            catalog_item_id: CATALOG_ITEM_ID,
          },
        ],
      },
    }),
    [
      {
        cartItemId: ITEM_GUID,
        catalogItemId: CATALOG_ITEM_ID,
      },
    ],
  );
});

test("reserves and verifies an attachment staging cart item", async () => {
  const addCalls = [];
  let getCartCalls = 0;
  const context = {
    ...action,
    catalogItemSysId: CATALOG_ITEM_ID,
    quantity: 1,
    variables: {
      requested_for: "c".repeat(32),
    },
    requestedFor: "c".repeat(32),
    itemGuid: ITEM_GUID,
    servicenow: {
      async addItemToCart(args) {
        addCalls.push(args);
        return {
          cart_id: "default",
        };
      },
      async getCart() {
        getCartCalls += 1;
        if (getCartCalls === 1) {
          return {
            none: {
              items: [],
            },
          };
        }
        return {
          none: {
            items: [
              {
                cart_item_id: ITEM_GUID,
                catalog_item_id: CATALOG_ITEM_ID,
              },
            ],
          },
        };
      },
    },
  };

  const response = await action.run.call(context, {
    $: exportProbe(),
  });

  assert.equal(response.cart_item_id, ITEM_GUID);
  assert.equal(addCalls[0].data.sysparm_item_guid, ITEM_GUID);
});

test("uses the returned reserved id without querying the default cart for a named cart", async () => {
  const response = {
    cart_id: "cart_plan_42",
    items: [
      {
        cart_item_id: ITEM_GUID,
        catalog_item_id: CATALOG_ITEM_ID,
      },
    ],
  };
  const context = {
    ...action,
    catalogItemSysId: CATALOG_ITEM_ID,
    quantity: 1,
    cartName: "cart_plan_42",
    itemGuid: ITEM_GUID,
    servicenow: {
      async addItemToCart({ data }) {
        assert.equal(data.sysparm_cart_name, "cart_plan_42");
        assert.equal(data.sysparm_item_guid, ITEM_GUID);
        return response;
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

test("returns the actual cart item created when no reserved guid is requested", async () => {
  const actualCartItemId = "d".repeat(32);
  const context = {
    ...action,
    catalogItemSysId: CATALOG_ITEM_ID,
    quantity: 1,
    variables: {},
    requestedFor: "c".repeat(32),
    servicenow: {
      async addItemToCart() {
        return {
          cart_id: "default",
          items: [
            {
              cart_item_id: actualCartItemId,
              catalog_item_id: CATALOG_ITEM_ID,
            },
          ],
        };
      },
      async getCart() {
        return {
          none: {
            items: [],
          },
        };
      },
    },
  };

  const response = await action.run.call(context, {
    $: exportProbe(),
  });

  assert.equal(response.cart_item_id, actualCartItemId);
});

test("returns the newly added line when the cart already contains the same catalog item", async () => {
  const existingCartItemId = "d".repeat(32);
  const newCartItemId = "e".repeat(32);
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
          none: {
            items: getCartCalls === 1
              ? [
                {
                  cart_item_id: existingCartItemId,
                  catalog_item_id: CATALOG_ITEM_ID,
                },
              ]
              : [
                {
                  cart_item_id: existingCartItemId,
                  catalog_item_id: CATALOG_ITEM_ID,
                },
                {
                  cart_item_id: newCartItemId,
                  catalog_item_id: CATALOG_ITEM_ID,
                },
              ],
          },
        };
      },
    },
  };

  const response = await action.run.call(context, {
    $: exportProbe(),
  });

  assert.equal(response.cart_item_id, newCartItemId);
});

test("does not attribute an ambiguous concurrent cart line to this add", async () => {
  const firstConcurrentId = "d".repeat(32);
  const secondConcurrentId = "e".repeat(32);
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
          none: {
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
          },
        };
      },
    },
  };

  const response = await action.run.call(context, {
    $: exportProbe(),
  });

  assert.equal(response.cart_item_id, undefined);
  assert.equal(getCartCalls, 2);
});

test("rejects a reserved item GUID that already exists before the add", async () => {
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
          none: {
            items: [
              {
                cart_item_id: ITEM_GUID,
                catalog_item_id: CATALOG_ITEM_ID,
              },
            ],
          },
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

test("fails closed when ServiceNow ignores the reserved item GUID", async () => {
  let getCartCalls = 0;
  const context = {
    ...action,
    catalogItemSysId: CATALOG_ITEM_ID,
    quantity: 1,
    variables: {},
    itemGuid: ITEM_GUID,
    servicenow: {
      async addItemToCart() {
        return {};
      },
      async getCart() {
        getCartCalls += 1;
        return {
          none: {
            items: getCartCalls === 1
              ? []
              : [
                {
                  cart_item_id: "c".repeat(32),
                  catalog_item_id: CATALOG_ITEM_ID,
                },
              ],
          },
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
