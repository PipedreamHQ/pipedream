import assert from "node:assert/strict";
import test from "node:test";
import action from "../actions/get-catalog-ui-policies/get-catalog-ui-policies.mjs";
import servicenow from "../servicenow.app.mjs";
import { portalUiPolicyRows } from "./portal-ui-policies.mjs";

const ITEM = "f4bf6e0ddb24c010b89d7e88f496192f";
const POLICY = "031f34253b7d8750ad3e2f9aa4e45adf";
const VARIABLE = "df00f24ddb24c010b89d7e88f4961980";

const catalogVariables = () => [
  {
    name: "access_page",
    type: 5,
    choices: [
      {
        value: "portal",
        label: "Portal",
      },
    ],
  },
];

const portalPage = () => ({
  containers: [
    {
      widgets: [
        {
          data: {
            sc_cat_item: {
              sys_id: ITEM,
              client_script: "do-not-return-client-script",
              _fields: {
                access_page: {
                  _cat_variable: true,
                  visible: false,
                  value: "portal",
                },
                u_groups: {
                  _cat_variable: true,
                  visible: true,
                },
              },
              policy: [
                {
                  sys_id: POLICY,
                  short_description: "do-not-return-description",
                  script: "do-not-return-policy-script",
                  order: 100,
                  onload: true,
                  reverse: true,
                  conditions: [
                    {
                      catalog_variable: VARIABLE,
                      catalog_operator: "LIKE",
                      value: "88a338513ba8c39481a28f8e53e45a1a",
                    },
                  ],
                  actions: [
                    {
                      name: "variables.ixp_dev_acknowledment",
                      visible: "true",
                      mandatory: "true",
                    },
                  ],
                },
              ],
            },
          },
        },
      ],
    },
  ],
});

const requestError = (status) => Object.assign(new Error(`HTTP ${status}`), {
  isAxiosError: true,
  response: {
    status,
  },
});

const hiddenRow = (name, portalValue) => ({
  catalog_variable: name,
  visible: "false",
  ...(portalValue && {
    portal_value: portalValue,
  }),
  catalog_ui_policy: {
    sys_id: "portal_starting_visibility",
    catalog_conditions: "",
    order: "-1",
    on_load: "true",
    reverse_if_false: "false",
  },
});

async function run({
  policyAnswer,
  page = portalPage(),
  variables = catalogVariables(),
  limit,
}) {
  let portalCalls = 0;
  const summaries = [];
  const self = {
    catalogItemSysId: ITEM,
    limit,
    servicenow: {
      async getCatalogItemVariableSets() {
        return [];
      },
      async getCatalogUiPolicies() {
        if (policyAnswer instanceof Error) throw policyAnswer;
        return policyAnswer;
      },
      async getCatalogUiPolicyActions() {
        return [
          {
            ui_policy: POLICY,
            catalog_variable: "u_groups",
            visible: "false",
          },
        ];
      },
      async getCatalogItemPortalPage(args) {
        portalCalls++;
        assert.equal(args.catalogItemSysId, ITEM);
        assert.ok(args.$);
        assert.deepEqual(Object.keys(args).sort(), [
          "$",
          "catalogItemSysId",
        ]);
        return page;
      },
      async getCatalogItemVariables(args) {
        assert.equal(args.catalogItemSysId, ITEM);
        assert.ok(args.$);
        return variables;
      },
    },
  };
  const result = await action.run.call(self, {
    $: {
      export: (key, value) => summaries.push([
        key,
        value,
      ]),
    },
  });
  return {
    result,
    portalCalls,
    summaries,
  };
}

test("a complete table read never calls the portal", async () => {
  const { result, portalCalls } = await run({
    policyAnswer: [
      {
        sys_id: POLICY,
        catalog_conditions: "",
        order: "100",
      },
    ],
  });
  assert.equal(portalCalls, 0);
  assert.equal(result[0].catalog_ui_policy.sys_id, POLICY);
});

test("a table 403 returns only normalized portal policy rows", async () => {
  const { result, portalCalls, summaries } = await run({
    policyAnswer: requestError(403),
  });
  assert.equal(portalCalls, 1);
  assert.deepEqual(result, [
    hiddenRow("access_page", "portal"),
    {
      catalog_variable: "ixp_dev_acknowledment",
      visible: "true",
      mandatory: "true",
      disabled: "",
      value_action: "",
      catalog_ui_policy: {
        sys_id: POLICY,
        catalog_conditions: `IO:${VARIABLE}LIKE88a338513ba8c39481a28f8e53e45a1a^EQ`,
        order: "100",
        on_load: "true",
        reverse_if_false: "true",
      },
    },
  ]);
  const serialized = JSON.stringify(result);
  assert.doesNotMatch(serialized, /script|description|containers|widgets/);
  assert.match(summaries[0][1], /Service Portal form/);
});

test("hidden values are returned only when declared as catalog choices", async () => {
  const page = portalPage();
  page.containers[0].widgets[0].data.sc_cat_item._fields.notes = {
    _cat_variable: true,
    visible: false,
    value: "employee-specific secret",
  };
  page.containers[0].widgets[0].data.sc_cat_item._fields.undeclared_choice = {
    _cat_variable: true,
    visible: false,
    value: "not-declared",
  };
  page.containers[0].widgets[0].data.sc_cat_item._fields.employee_lookup = {
    _cat_variable: true,
    visible: false,
    value: "employee-record",
  };
  const { result } = await run({
    policyAnswer: requestError(403),
    page,
    variables: [
      ...catalogVariables(),
      {
        name: "notes",
        type: 6,
      },
      {
        name: "undeclared_choice",
        type: 5,
        choices: [
          {
            value: "declared",
          },
        ],
      },
      {
        name: "employee_lookup",
        type: 18,
        choices: [
          {
            value: "employee-record",
          },
        ],
      },
    ],
  });
  const startingRows = result.filter((row) =>
    row.catalog_ui_policy.sys_id === "portal_starting_visibility");
  assert.deepEqual(startingRows, [
    hiddenRow("access_page", "portal"),
    hiddenRow("notes"),
    hiddenRow("undeclared_choice"),
    hiddenRow("employee_lookup"),
  ]);
  assert.doesNotMatch(JSON.stringify(result), /employee-specific secret|not-declared|employee-record/);
});

test("condition flags accept booleans and string booleans consistently", () => {
  const page = portalPage();
  const policy = page.containers[0].widgets[0].data.sc_cat_item.policy[0];
  policy.conditions.push(
    {
      catalog_variable: "second",
      catalog_operator: "=",
      value: "two",
      newquery: "false",
      or: "false",
    },
    {
      catalog_variable: "third",
      catalog_operator: "=",
      value: "three",
      newquery: false,
      or: true,
    },
    {
      catalog_variable: "fourth",
      catalog_operator: "=",
      value: "four",
      newquery: "true",
      or: "false",
    },
  );
  const rows = portalUiPolicyRows(page, ITEM, catalogVariables());
  assert.equal(
    rows.at(-1).catalog_ui_policy.catalog_conditions,
    `IO:${VARIABLE}LIKE88a338513ba8c39481a28f8e53e45a1a^EQ`
      .replace("^EQ", "^IO:second=two^ORIO:third=three^NQIO:fourth=four^EQ"),
  );
});

test("malformed condition flags fail closed", () => {
  for (const malformed of [
    "yes",
    1,
    {},
  ]) {
    const page = portalPage();
    const condition = page.containers[0].widgets[0].data.sc_cat_item.policy[0].conditions[0];
    condition.or = malformed;
    assert.throws(
      () => portalUiPolicyRows(page, ITEM, catalogVariables()),
      /condition or flag is not a boolean value/,
    );
  }
});

test("the portal fallback preserves the existing limit", async () => {
  const { result } = await run({
    policyAnswer: requestError(403),
    limit: 1,
  });
  assert.equal(result.length, 1);
});

test("401, 500, and non-request failures do not call the portal", async () => {
  for (const error of [
    requestError(401),
    requestError(500),
    new TypeError("bug"),
  ]) {
    await assert.rejects(run({
      policyAnswer: error,
    }), {
      message: error.message,
    });
  }
});

test("mismatched and incomplete portal forms fail closed", async () => {
  const mismatched = portalPage();
  mismatched.containers[0].widgets[0].data.sc_cat_item.sys_id = "a".repeat(32);
  await assert.rejects(run({
    policyAnswer: requestError(403),
    page: mismatched,
  }), /0 matching catalog forms/);
  await assert.rejects(run({
    policyAnswer: requestError(403),
    page: {
      sc_cat_item: {
        sys_id: ITEM,
      },
    },
  }), /missing policies or starting field state/);
});

test("oversized portal collections and strings fail closed", () => {
  const tooManyFields = portalPage();
  tooManyFields.containers[0].widgets[0].data.sc_cat_item._fields = Object.fromEntries(
    Array.from({
      length: 1_001,
    }, (_, index) => [
      `field_${index}`,
      {
        _cat_variable: true,
        visible: true,
      },
    ]),
  );
  assert.throws(() => portalUiPolicyRows(tooManyFields, ITEM, catalogVariables()), /exceeds 1000 fields/);

  const longValue = portalPage();
  longValue.containers[0].widgets[0].data.sc_cat_item.policy[0].conditions[0].value = "x".repeat(8_193);
  assert.throws(() => portalUiPolicyRows(longValue, ITEM, catalogVariables()), /exceeds 8192 characters/);
});

test("the app method cannot be redirected to another host or path", async () => {
  let request;
  const app = {
    $auth: {
      instance_name: "workdaypreview",
    },
    _instanceBaseUrl: servicenow.methods._instanceBaseUrl,
    async _makeRequest(args) {
      request = args;
      return {};
    },
  };
  await servicenow.methods.getCatalogItemPortalPage.call(app, {
    catalogItemSysId: ITEM,
    baseURL: "https://attacker.example",
    url: "/steal-token",
    params: {
      redirect: "https://attacker.example",
    },
  });
  assert.equal(request.baseURL, "https://workdaypreview.service-now.com/api/now");
  assert.equal(request.url, "/sp/page");
  assert.deepEqual(request.params, {
    id: "sc_cat_item",
    sys_id: ITEM,
  });
  assert.equal(request.maxContentLength, 1_048_576);
  assert.equal(request.maxRedirects, 0);
  assert.equal(request.timeout, 30_000);
});

