// # Scopes (INTC-482). App-level scope data is in components/aweber/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /1.0/accounts/{accountId}?ws.op=findSubscribers
//       requires: [[subscriber.read, subscriber.read-extended]]
//   option_props: [accountId]
//   requires: [[subscriber.read, subscriber.read-extended]]
//   confidence: verified
//   notes: Polls; no webhook. 200 with subscriber.read and with subscriber.read-extended; 403 "Missing required scopes - subscriber.read" with only account.read and with account.read + subscriber.write. The Account ID dropdown adds account.read.
//   docs: ["https://api.aweber.com/#tag/Subscribers"]

import constants from "../../common/constants.mjs";
import common from "../common.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "aweber-subscriber-added",
  name: "Subscriber Added",
  description: "Emit new event when a subscriber in a list is added. [See the docs here](https://api.aweber.com/#tag/Subscribers/paths/~1accounts~1{accountId}~1lists~1{listId}~1subscribers/get)",
  type: "source",
  version: "0.0.5",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getResourceFn() {
      return this.aweberApp.getSubscribersForAccount;
    },
    getResourceFnArgs(args) {
      return {
        ...args,
        accountId: this.accountId,
        params: {
          [constants.PAGINATION.OPTIONS_PROP]: "findSubscribers",
        },
      };
    },
    getSummary(resource) {
      return `Subscriber added ${resource.email}`;
    },
  },
  sampleEmit,
};
