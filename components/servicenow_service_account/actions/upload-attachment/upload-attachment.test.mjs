import assert from "node:assert/strict";
import { test } from "node:test";
import action from "./upload-attachment.mjs";

test("exposes attachment upload through the service-account app", () => {
  assert.equal(action.key, "servicenow_service_account-upload-attachment");
  assert.equal(action.props.servicenow.app, "servicenow_service_account");
  assert.equal(typeof action.props.servicenow.methods.uploadAttachment, "function");
  assert.equal(action.props.contentBase64.type, "string");
});
