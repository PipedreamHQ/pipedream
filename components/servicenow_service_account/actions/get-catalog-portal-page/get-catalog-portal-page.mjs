import action from "@pipedream/servicenow/actions/get-catalog-portal-page/get-catalog-portal-page.mjs";
import { wrapAction } from "../../common/utils.mjs";

export default wrapAction(action, {
  key: "servicenow_service_account-get-catalog-portal-page",
  version: "0.0.1",
});
