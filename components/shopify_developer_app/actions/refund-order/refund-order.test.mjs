// Unit tests for Refund Order, with a stubbed Shopify GraphQL client. Run from the
// repository root:
// node --test components/shopify_developer_app/actions/refund-order/refund-order.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import action from "./refund-order.mjs";
import shopifyApp from "../../shopify_developer_app.app.mjs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const REFUND_RESPONSE = {
  refundCreate: {
    refund: {
      id: "gid://shopify/Refund/2",
      order: {
        id: "gid://shopify/Order/2",
      },
    },
    userErrors: [],
  },
};

function createTestApp(graphql = () => REFUND_RESPONSE) {
  const calls = [];
  const testApp = {
    ...shopifyApp.methods,
    $auth: {
      shop_id: "test-shop",
      access_token: "test-token",
    },
    getShopifyInstance() {
      return {
        async graphql(query, variables) {
          calls.push({
            query,
            variables,
          });
          return graphql(query, variables, calls.length);
        },
      };
    },
    // Keep the real retry path but skip the multi-second backoff.
    _withRetries(apiCall, opts = {}) {
      return shopifyApp.methods._withRetries.call(this, apiCall, {
        ...opts,
        retryOpts: {
          retries: 2,
          factor: 1,
          minTimeout: 0,
        },
      });
    },
  };
  return {
    testApp,
    calls,
  };
}

async function runAction(shopify, props = {}) {
  const summary = {};
  const lineItemId = "gid://shopify/LineItem/1";
  const result = await action.run.call({
    orderId: "gid://shopify/Order/2",
    lineItemIds: [
      lineItemId,
    ],
    [`quantity_${lineItemId}`]: 1,
    [`restockType_${lineItemId}`]: "RETURN",
    [`locationId_${lineItemId}`]: "gid://shopify/Location/1",
    shopify,
    ...props,
  }, {
    $: {
      export: (key, value) => {
        summary[key] = value;
      },
    },
  });
  return {
    result,
    summary: summary.$summary,
  };
}

function assertIdempotentMutation(query) {
  assert.match(query, /mutation\s+RefundLineItem\(\s*\$input:\s*RefundInput!,\s*\$key:\s*String!\s*\)/);
  assert.match(query, /refundCreate\(\s*input:\s*\$input\s*\)\s*@idempotent\(\s*key:\s*\$key\s*\)/);
}

test("sends a supplied idempotency key with the refundCreate mutation", async () => {
  const {
    testApp, calls,
  } = createTestApp();
  const { summary } = await runAction(testApp, {
    idempotencyKey: "refund-key-123",
  });

  assert.equal(calls.length, 1);
  assertIdempotentMutation(calls[0].query);
  assert.equal(calls[0].variables.key, "refund-key-123");
  assert.equal(calls[0].variables.input.orderId, "gid://shopify/Order/2");
  assert.equal(calls[0].variables.input.note, undefined);
  assert.deepEqual(calls[0].variables.input.refundLineItems, [
    {
      lineItemId: "gid://shopify/LineItem/1",
      quantity: 1,
      restockType: "RETURN",
      locationId: "gid://shopify/Location/1",
    },
  ]);
  assert.equal(summary, "Refunded order with ID: gid://shopify/Order/2");
});

test("generates an idempotency key when none is provided", async () => {
  const {
    testApp, calls,
  } = createTestApp();
  await runAction(testApp);

  assert.equal(calls.length, 1);
  assertIdempotentMutation(calls[0].query);
  assert.match(calls[0].variables.key, UUID_RE);
});

test("the app method also falls back to a generated key", async () => {
  const {
    testApp, calls,
  } = createTestApp();
  await testApp.refundOrder({
    input: {
      orderId: "gid://shopify/Order/2",
    },
  });

  assert.equal(calls.length, 1);
  assertIdempotentMutation(calls[0].query);
  assert.match(calls[0].variables.key, UUID_RE);
});

test("retries reuse the supplied idempotency key", async () => {
  let attempts = 0;
  const {
    testApp, calls,
  } = createTestApp(() => {
    attempts += 1;
    if (attempts === 1) {
      throw Object.assign(new Error("Throttled"), {
        extensions: {
          code: "THROTTLED",
        },
      });
    }
    return REFUND_RESPONSE;
  });

  await runAction(testApp, {
    idempotencyKey: "retry-key-456",
  });

  assert.equal(calls.length, 2);
  assertIdempotentMutation(calls[0].query);
  assert.equal(calls[0].variables.key, "retry-key-456");
  assert.equal(calls[1].variables.key, "retry-key-456");
});

test("retries reuse the generated idempotency key", async () => {
  let attempts = 0;
  const {
    testApp, calls,
  } = createTestApp(() => {
    attempts += 1;
    if (attempts === 1) {
      throw Object.assign(new Error("Throttled"), {
        extensions: {
          code: "THROTTLED",
        },
      });
    }
    return REFUND_RESPONSE;
  });

  await runAction(testApp);

  assert.equal(calls.length, 2);
  assertIdempotentMutation(calls[0].query);
  assert.match(calls[0].variables.key, UUID_RE);
  assert.equal(calls[1].variables.key, calls[0].variables.key);
});
