import assert from "node:assert/strict";
import {
  describe,
  it,
} from "node:test";
import action from "../actions/get-catalog-portal-page/get-catalog-portal-page.mjs";
import servicenow from "../servicenow.app.mjs";

const ITEM = "60d93c5047256610ad5fdb59116d43ed";

const context = () => ({
  $: {
    export() {},
  },
});

describe("get catalog portal page action", () => {
  it("validates the item and returns the portal response unchanged", async () => {
    const page = {
      containers: [
        {
          widgets: [
            {
              data: {
                sc_cat_item: {
                  sys_id: ITEM,
                  policy: [],
                  _fields: {},
                },
              },
            },
          ],
        },
      ],
    };
    let args;
    const result = await action.run.call({
      catalogItemSysId: ITEM.toUpperCase(),
      servicenow: {
        async getCatalogItemPortalPage(request) {
          args = request;
          return page;
        },
      },
    }, context());

    assert.equal(result, page);
    assert.equal(args.catalogItemSysId, ITEM);
    assert.ok(args.$);
  });

  it("rejects an invalid sys_id before making a request", async () => {
    let called = false;
    await assert.rejects(action.run.call({
      catalogItemSysId: "not-an-id",
      servicenow: {
        async getCatalogItemPortalPage() {
          called = true;
        },
      },
    }, context()), /32-character ServiceNow/);
    assert.equal(called, false);
  });
});

describe("catalog portal page request security", () => {
  it("pins the destination, method, query, and transport limits", async () => {
    let request;
    const app = {
      $auth: {
        instance_name: "workdaypreview",
      },
      _instanceBaseUrl: servicenow.methods._instanceBaseUrl,
      async _makeRequest(args) {
        request = args;
        return {
          containers: [],
        };
      },
    };

    await servicenow.methods.getCatalogItemPortalPage.call(app, {
      catalogItemSysId: ITEM,
      baseURL: "https://attacker.example",
      method: "delete",
      url: "/steal-token",
      params: {
        arbitrary: true,
      },
      maxRedirects: 10,
    });

    assert.equal(request.baseURL, "https://workdaypreview.service-now.com/api/now");
    assert.equal(request.url, "/sp/page");
    assert.equal(request.method, "get");
    assert.deepEqual(request.params, {
      id: "sc_cat_item",
      sys_id: ITEM,
    });
    assert.equal(request.maxContentLength, 1_048_576);
    assert.equal(request.maxBodyLength, 1_048_576);
    assert.equal(request.maxRedirects, 0);
    assert.equal(request.timeout, 30_000);
  });
});
