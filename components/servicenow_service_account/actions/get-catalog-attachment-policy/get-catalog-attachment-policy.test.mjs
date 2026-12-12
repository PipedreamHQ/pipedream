import assert from "node:assert/strict";
import { test } from "node:test";
import action from "./get-catalog-attachment-policy.mjs";

test("exposes catalog attachment policy through the service-account app", () => {
  assert.equal(action.key, "servicenow_service_account-get-catalog-attachment-policy");
  assert.equal(action.props.servicenow.app, "servicenow_service_account");
  assert.equal(action.props.catalogItemSysId.propDefinition[0].app, "servicenow_service_account");
});
