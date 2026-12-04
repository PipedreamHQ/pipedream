// # Scopes (INTC-482). App-level scope data is in components/aweber/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /1.0/accounts/{accountId}/lists
//       requires: [[list.read]]
//   option_props: [accountId]
//   requires: [[list.read]]
//   confidence: verified
//   notes: 401 "Missing required scopes - list.read" on three connections that lacked it; 200 with it. The Account ID dropdown adds account.read (see options).
//   docs: ["https://api.aweber.com/#tag/Lists"]

import aweberApp from "../../aweber.app.mjs";
import constants from "../../common/constants.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "aweber-get-lists",
  name: "Get Lists",
  description: "Get a paginated collection of subscriber lists. [See the docs here](https://api.aweber.com/#tag/Lists/paths/~1accounts~1{accountId}~1lists/get).",
  type: "action",
  version: "0.0.5",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    aweberApp,
    accountId: {
      propDefinition: [
        aweberApp,
        "accountId",
      ],
    },
    start: {
      propDefinition: [
        aweberApp,
        "wsStart",
      ],
    },
    size: {
      propDefinition: [
        aweberApp,
        "wsSize",
      ],
    },
    max: {
      propDefinition: [
        aweberApp,
        "max",
      ],
    },
  },
  async run({ $ }) {
    const {
      accountId,
      start,
      size,
      max,
    } = this;

    const stream = await this.aweberApp.getResourcesStream({
      resourceFn: this.aweberApp.getLists,
      resourceFnArgs: {
        $,
        accountId,
        params: {
          [constants.PAGINATION.SIZE_PROP]: size,
          [constants.PAGINATION.START_PROP]: start,
        },
      },
      max,
    });
    const lists = await utils.streamIterator(stream);
    const summaryEnd = utils.summaryEnd(lists.length, "list");

    $.export("$summary", `Successfully retrieved ${summaryEnd}.`);

    return lists;
  },
};
