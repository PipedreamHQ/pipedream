// # Scopes (INTC-482). App-level scope data is in components/aweber/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /1.0/accounts/{accountId}/lists/{listId}/subscribers
//       requires: [[subscriber.read, subscriber.read-extended]]
//   option_props: [accountId, listId]
//   requires: [[subscriber.read, subscriber.read-extended]]
//   confidence: verified
//   notes: 200 with subscriber.read (plus list.read and email.read), and 200 on a connection with subscriber.read-extended (plus email.write and list.write) but not subscriber.read. Refused, naming subscriber.read, with only account.read and with account.read + subscriber.write. The subscriber.read-extended result came from a bundled connection (email.write and list.write were also granted), but neither covers any other call that was tried. name, email, tags and misc_notes came back on subscriber.read alone; ip_address was present but null for the subscribers tested, so whether it needs the extended scope is not known. The dropdowns add account.read and list.read (see options).
//   docs: ["https://api.aweber.com/#tag/Subscribers"]

import aweberApp from "../../aweber.app.mjs";
import constants from "../../common/constants.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "aweber-get-subscribers",
  name: "Get Subscribers",
  description: "Get a paginated collection of subscribers under the specified account and list. [See the docs here](https://api.aweber.com/#tag/Subscribers/paths/~1accounts~1{accountId}~1lists~1{listId}~1subscribers/get).",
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
    listId: {
      propDefinition: [
        aweberApp,
        "listId",
        ({ accountId }) => ({
          accountId,
        }),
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
      listId,
      start,
      size,
      max,
    } = this;

    const stream = await this.aweberApp.getResourcesStream({
      resourceFn: this.aweberApp.getSubscribersForList,
      resourceFnArgs: {
        $,
        accountId,
        listId,
        params: {
          [constants.PAGINATION.SIZE_PROP]: size,
          [constants.PAGINATION.START_PROP]: start,
        },
      },
      max,
    });
    const subscribers = await utils.streamIterator(stream);
    const summaryEnd = utils.summaryEnd(subscribers.length, "subscriber");

    $.export("$summary", `Successfully retrieved ${summaryEnd}.`);

    return subscribers;
  },
};
