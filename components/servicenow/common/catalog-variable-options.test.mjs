import assert from "node:assert/strict";
import {
  describe,
  it,
} from "node:test";
import action from "../actions/search-catalog-variable-options/search-catalog-variable-options.mjs";
import servicenow from "../servicenow.app.mjs";
import {
  catalogVariableOptionRows,
  catalogVariablePicker,
} from "./catalog-variable-options.mjs";

const ITEM = "f4bf6e0ddb24c010b89d7e88f496192f";
const VARIABLE = "df00f24ddb24c010b89d7e88f4961980";

describe("catalogVariablePicker", () => {
  it("derives list collector metadata from a variable belonging to the item", () => {
    assert.deepEqual(catalogVariablePicker([
      {
        id: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        type: 21,
        table: "u_ad_security_group",
        display_field: "u_name",
      },
    ], "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"), {
      table: "u_ad_security_group",
      labelField: "u_name",
    });
  });

  it("finds a nested reference variable", () => {
    assert.deepEqual(catalogVariablePicker([
      {
        children: [
          {
            sys_id: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
            type: 8,
            reference: "sys_user",
            display_field: "name",
          },
        ],
      },
    ], "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"), {
      table: "sys_user",
      labelField: "name",
    });
  });

  it("rejects a variable that is not on the item", () => {
    assert.throws(
      () => catalogVariablePicker([], "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"),
      /does not identify exactly one variable/,
    );
  });

  it("rejects caller-independent unsafe metadata", () => {
    assert.throws(
      () => catalogVariablePicker([
        {
          id: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
          type: 21,
          table: "sys_user^active=true",
          display_field: "name",
        },
      ], "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"),
      /safe reference table/,
    );
  });
});

describe("catalogVariableOptionRows", () => {
  it("returns only unique value and label pairs", () => {
    assert.deepEqual(catalogVariableOptionRows({
      items: [
        {
          sys_id: "one",
          u_name: "First",
          ignored: "secret",
        },
        {
          sys_id: "one",
          u_name: "Duplicate",
        },
        {
          sys_id: "two",
          $$displayValue: "Second",
        },
        {
          sys_id: "",
          u_name: "Missing ID",
        },
      ],
    }, "u_name", 10), [
      {
        value: "one",
        label: "First",
      },
      {
        value: "two",
        label: "Second",
      },
    ]);
  });

  it("honors the result limit", () => {
    assert.equal(catalogVariableOptionRows({
      items: [
        {
          sys_id: "one",
          name: "First",
        },
        {
          sys_id: "two",
          name: "Second",
        },
      ],
    }, "name", 1).length, 1);
  });

  it("does not turn a changed response shape into an empty result", () => {
    assert.throws(
      () => catalogVariableOptionRows({}, "name", 10),
      /missing items/,
    );
  });
});

describe("search catalog variable options action", () => {
  it("uses only catalog metadata to search and returns the reduced rows", async () => {
    let searchArgs;
    const result = await action.run.call({
      catalogItemSysId: ITEM,
      variableSysId: VARIABLE,
      term: "runtime",
      limit: 20,
      servicenow: {
        async getCatalogItemVariables() {
          return [
            {
              id: VARIABLE,
              type: 21,
              table: "u_ad_security_group",
              display_field: "u_name",
            },
          ];
        },
        async searchCatalogVariableOptions(args) {
          searchArgs = args;
          return {
            items: [
              {
                sys_id: "one",
                u_name: "ml.runtime.dev",
                secret: "not returned",
              },
            ],
          };
        },
      },
    }, {
      $: {
        export() {},
      },
    });
    assert.deepEqual(result, [
      {
        value: "one",
        label: "ml.runtime.dev",
      },
    ]);
    assert.deepEqual({
      ...searchArgs,
      $: Boolean(searchArgs.$),
    }, {
      $: true,
      catalogItemSysId: ITEM,
      variableSysId: VARIABLE,
      table: "u_ad_security_group",
      labelField: "u_name",
      term: "runtime",
      limit: 20,
    });
  });

  it("rejects encoded-query input before calling ServiceNow", async () => {
    let called = false;
    await assert.rejects(action.run.call({
      catalogItemSysId: ITEM,
      variableSysId: VARIABLE,
      term: "runtime^ORactive=true",
      limit: 20,
      servicenow: {
        async getCatalogItemVariables() {
          called = true;
          return [];
        },
      },
    }, {
      $: {
        export() {},
      },
    }), /reserved by ServiceNow/);
    assert.equal(called, false);
  });

  it("cannot redirect the app method or replace the fixed query shape", async () => {
    let request;
    const app = {
      $auth: {
        instance_name: "workdaypreview",
      },
      _instanceBaseUrl: servicenow.methods._instanceBaseUrl,
      async _makeRawRequest(args) {
        request = args;
        return {};
      },
    };
    await servicenow.methods.searchCatalogVariableOptions.call(app, {
      catalogItemSysId: ITEM,
      variableSysId: VARIABLE,
      table: "sys_user",
      labelField: "name",
      term: "victor",
      limit: 20,
      baseURL: "https://attacker.example",
      url: "/steal-token",
      data: {
        arbitrary: true,
      },
    });
    assert.equal(request.baseURL, "https://workdaypreview.service-now.com");
    assert.equal(request.url, "/angular.do");
    assert.deepEqual(request.params, {
      sysparm_type: "sp_ref_list_data",
    });
    assert.deepEqual(request.data, {
      table: "sys_user",
      q: "nameLIKEvictor^ORDERBYname^ORDERBYsys_id^EQ",
      start: 0,
      count: 20,
      sysparm_include_variables: true,
      variable_ids: VARIABLE,
      sysparm_id: ITEM,
    });
  });
});
