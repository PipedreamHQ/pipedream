import action from "@pipedream/servicenow/actions/guide-evaluate-change/guide-evaluate-change.mjs";
import { wrapAction } from "../../common/utils.mjs";

export default wrapAction(action, {
  key: "servicenow_service_account-guide-evaluate-change",
  version: "0.0.1",
});
