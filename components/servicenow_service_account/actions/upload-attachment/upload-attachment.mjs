import action from "@pipedream/servicenow/actions/upload-attachment/upload-attachment.mjs";
import { wrapAction } from "../../common/utils.mjs";

export default wrapAction(action, {
  key: "servicenow_service_account-upload-attachment",
  version: "0.0.1",
});
