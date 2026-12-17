import assert from "node:assert/strict";
import {
  describe,
  it,
} from "node:test";
import evaluateChange from "../actions/guide-evaluate-change/guide-evaluate-change.mjs";
import initialState from "../actions/guide-initial-state/guide-initial-state.mjs";
import servicenow from "../servicenow.app.mjs";

const ITEM = "f4bf6e0ddb24c010b89d7e88f496192f";
const USER = "df00f24ddb24c010b89d7e88f4961980";
const GUIDE = "031f34253b7d8750ad3e2f9aa4e45adf";

const context = () => ({
  $: {
    export() {},
  },
});

describe("guide initial state action", () => {
  it("maps only the endpoint contract and returns the upstream JSON unchanged", async () => {
    const upstream = {
      result: {
        fields: [],
      },
    };
    let args;
    const result = await initialState.run.call({
      itemSysId: ITEM.toUpperCase(),
      requestedFor: USER,
      seed: JSON.stringify([
        {
          name: "requested_for",
          value: USER,
        },
      ]),
      guideSysId: GUIDE,
      asUser: USER,
      servicenow: {
        async getGuideScriptInitialState(request) {
          args = request;
          return upstream;
        },
      },
    }, context());

    assert.equal(result, upstream);
    assert.deepEqual({
      ...args,
      $: Boolean(args.$),
    }, {
      $: true,
      itemSysId: ITEM,
      requestedFor: USER,
      seed: `[{"name":"requested_for","value":"${USER}"}]`,
      guideSysId: GUIDE,
      asUser: USER,
    });
  });
});

describe("guide evaluate change action", () => {
  it("maps the body contract and preserves empty string values", async () => {
    const upstream = {
      result: {
        all_form_values: [],
      },
    };
    let args;
    const result = await evaluateChange.run.call({
      itemSysId: ITEM,
      changedField: "requested_for",
      changedValue: "",
      currentFormValues: `[{"name":"requested_for","value":"${USER}"}]`,
      guideSysId: GUIDE,
      asUser: USER,
      servicenow: {
        async evaluateGuideScriptChange(request) {
          args = request;
          return upstream;
        },
      },
    }, context());

    assert.equal(result, upstream);
    assert.deepEqual({
      ...args,
      $: Boolean(args.$),
    }, {
      $: true,
      itemSysId: ITEM,
      changedField: "requested_for",
      changedValue: "",
      currentFormValues: [
        {
          name: "requested_for",
          value: USER,
        },
      ],
      guideSysId: GUIDE,
      asUser: USER,
    });
  });
});

describe("guide script context request security", () => {
  it("pins the GET destination, method, query flags, and transport limits", async () => {
    let request;
    const app = {
      $auth: {
        instance_name: "workdaypreview",
      },
      _instanceBaseUrl: servicenow.methods._instanceBaseUrl,
      async _makeRawRequest(args) {
        request = args;
        return {
          result: {},
        };
      },
    };

    await servicenow.methods.getGuideScriptInitialState.call(app, {
      itemSysId: ITEM,
      requestedFor: USER,
      seed: "[]",
      guideSysId: GUIDE,
      asUser: USER,
      baseURL: "https://attacker.example",
      method: "delete",
      url: "/steal-token",
      params: {
        arbitrary: true,
      },
      maxRedirects: 10,
    });

    assert.equal(request.baseURL, "https://workdaypreview.service-now.com");
    assert.equal(request.method, "get");
    assert.equal(request.url, "/api/work2/guide_script_context/initial_state");
    assert.deepEqual(request.params, {
      item_sys_id: ITEM,
      requested_for: USER,
      seed: "[]",
      guide_sys_id: GUIDE,
      as_user: USER,
      format: "list",
      include_all_values: "true",
    });
    assert.equal(request.maxContentLength, 2_097_152);
    assert.equal(request.maxBodyLength, 262_144);
    assert.equal(request.maxRedirects, 0);
    assert.equal(request.timeout, 30_000);
  });

  it("pins the POST destination, body flags, and transport limits", async () => {
    let request;
    const app = {
      $auth: {
        instance_name: "workdaypreview",
      },
      _instanceBaseUrl: servicenow.methods._instanceBaseUrl,
      async _makeRawRequest(args) {
        request = args;
        return {
          result: {},
        };
      },
    };

    await servicenow.methods.evaluateGuideScriptChange.call(app, {
      itemSysId: ITEM,
      changedField: "location",
      changedValue: "Dublin",
      currentFormValues: [
        {
          name: "location",
          value: "Dublin",
        },
      ],
      guideSysId: GUIDE,
      asUser: USER,
      baseURL: "https://attacker.example",
      method: "delete",
      url: "/steal-token",
      data: {
        arbitrary: true,
      },
      maxRedirects: 10,
    });

    assert.equal(request.baseURL, "https://workdaypreview.service-now.com");
    assert.equal(request.method, "post");
    assert.equal(request.url, "/api/work2/guide_script_context/evaluate_change");
    assert.deepEqual(request.data, {
      item_sys_id: ITEM,
      changed_field: "location",
      changed_value: "Dublin",
      current_form_values: [
        {
          name: "location",
          value: "Dublin",
        },
      ],
      guide_sys_id: GUIDE,
      as_user: USER,
      format: "list",
      include_all_values: true,
    });
    assert.equal(request.maxContentLength, 2_097_152);
    assert.equal(request.maxBodyLength, 262_144);
    assert.equal(request.maxRedirects, 0);
    assert.equal(request.timeout, 30_000);
  });
});

describe("guide script context input rejection", () => {
  it("rejects invalid sys_ids and field names before a request", async () => {
    let called = false;
    const app = {
      async evaluateGuideScriptChange() {
        called = true;
      },
    };
    await assert.rejects(evaluateChange.run.call({
      itemSysId: "not-a-sys-id",
      changedField: "safe",
      changedValue: "value",
      currentFormValues: "[]",
      servicenow: app,
    }, context()), /32-character ServiceNow/);
    await assert.rejects(evaluateChange.run.call({
      itemSysId: ITEM,
      changedField: "field^ORactive=true",
      changedValue: "value",
      currentFormValues: "[]",
      servicenow: app,
    }, context()), /ServiceNow field name/);
    assert.equal(called, false);
  });

  it("rejects malformed and oversized JSON and strings", async () => {
    const servicenow = {
      async getGuideScriptInitialState() {
        throw new Error("should not be called");
      },
      async evaluateGuideScriptChange() {
        throw new Error("should not be called");
      },
    };
    await assert.rejects(initialState.run.call({
      itemSysId: ITEM,
      seed: "{}",
      servicenow,
    }, context()), /JSON array/);
    await assert.rejects(evaluateChange.run.call({
      itemSysId: ITEM,
      changedField: "safe",
      changedValue: "x".repeat(32_769),
      currentFormValues: "[]",
      servicenow,
    }, context()), /cannot exceed 32768/);
    await assert.rejects(evaluateChange.run.call({
      itemSysId: ITEM,
      changedField: "safe",
      changedValue: "value",
      currentFormValues: "[{\"name\":\"unsafe-name\",\"value\":\"x\"}]",
      servicenow,
    }, context()), /ServiceNow field name/);
    await assert.rejects(evaluateChange.run.call({
      itemSysId: ITEM,
      changedField: "safe",
      changedValue: "value",
      currentFormValues: "[{\"name\":\"location\",\"value\":{\"id\":\"abc\"}}]",
      servicenow,
    }, context()), /only string `name` and `value` fields/);
    await assert.rejects(evaluateChange.run.call({
      itemSysId: ITEM,
      changedField: "safe",
      changedValue: "value",
      currentFormValues: `"${"x".repeat(131_073)}"`,
      servicenow,
    }, context()), /no larger than 131072/);
  });

  it("propagates upstream errors unchanged", async () => {
    const upstreamError = Object.assign(new Error("ServiceNow unavailable"), {
      response: {
        status: 503,
      },
    });
    await assert.rejects(initialState.run.call({
      itemSysId: ITEM,
      servicenow: {
        async getGuideScriptInitialState() {
          throw upstreamError;
        },
      },
    }, context()), (error) => error === upstreamError);
  });
});
