import action from "@pipedream/servicenow/actions/guide-initial-state/guide-initial-state.mjs";
import { wrapAction } from "../../common/utils.mjs";

export default wrapAction(action, {
  key: "servicenow_service_account-guide-initial-state",
  version: "0.0.1",
});
