import action from "@pipedream/servicenow/actions/get-catalog-attachment-policy/get-catalog-attachment-policy.mjs";
import { wrapAction } from "../../common/utils.mjs";

export default wrapAction(action, {
  key: "servicenow_service_account-get-catalog-attachment-policy",
  version: "0.0.1",
});
