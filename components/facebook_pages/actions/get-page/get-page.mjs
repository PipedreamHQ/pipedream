import common from "../common/common.mjs";
import { PAGE_FIELDS } from "../../common/constants.mjs";

export default {
  ...common,
  key: "facebook_pages-get-page",
  name: "Get Page",
  description: "Retrieves a Facebook Page. [See the documentation](https://developers.facebook.com/docs/graph-api/reference/user/accounts/)",
  version: "1.0.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  async run({ $ }) {
    const page = await this.facebookPages.findPage(this.page, {
      $,
      params: {
        fields: PAGE_FIELDS,
      },
    });

    $.export("$summary", `Successfully retrieved page with ID ${this.page}`);

    return page;
  },
};
