// # Scopes (INTC-482). App-level scope data is in components/aweber/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /1.0/accounts/{accountId}?ws.op=findSubscribers&email={email}
//       requires: [[subscriber.read, subscriber.read-extended]]
//     - call: POST /1.0/accounts/{accountId}/lists/{listId}/subscribers
//       requires: [[subscriber.write]]
//     - call: PATCH /1.0/accounts/{accountId}/lists/{listId}/subscribers?subscriber_email={email}
//       requires: [[subscriber.write]]
//   option_props: [accountId, listId, email]
//   requires: [[subscriber.read, subscriber.read-extended], [subscriber.write]]
//   confidence: verified
//   notes: findSubscribers returned 403 "Missing required scopes - subscriber.read" with account.read + subscriber.write, so subscriber.write does not cover the lookup (the docs' "search for" wording does not hold). It returned 200 with subscriber.read and with subscriber.read-extended. The create and update calls need subscriber.write (see add-subscriber and update-subscriber). The dropdowns add account.read and list.read.
//   docs: ["https://api.aweber.com/#tag/Subscribers"]

import aweberApp from "../../aweber.app.mjs";

export default {
  key: "aweber-create-or-update-subscriber",
  name: "Create Or Update Subscriber",
  description: "Create subscriber if the subscriber email is not existing or update the information for the specified subscriber by email. [See the docs here](https://api.aweber.com/#tag/Subscribers/paths/~1accounts~1{accountId}~1lists~1{listId}~1subscribers/patch).",
  type: "action",
  version: "0.0.3",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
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
    email: {
      propDefinition: [
        aweberApp,
        "email",
        ({
          accountId, listId,
        }) => ({
          accountId,
          listId,
        }),
      ],
    },
    name: {
      propDefinition: [
        aweberApp,
        "subscriberName",
      ],
      optional: true,
    },
    tags: {
      propDefinition: [
        aweberApp,
        "subscriberTags",
      ],
      optional: true,

    },
    notes: {
      type: "string",
      label: "Notes",
      description: "Miscellaneous notes about the subscriber",
      optional: true,
    },
  },
  async run({ $ }) {
    const {
      accountId,
      listId,
      email,
      name,
      tags,
      notes,
    } = this;

    const subscribers = await this.aweberApp.getSubscribersForAccount({
      accountId,
      params: {
        "ws.op": "findSubscribers",
        email,
      },
    });

    let requestFn = subscribers?.entries?.length
      ? this.aweberApp.updateSubscriber
      : this.aweberApp.addSubscriber;

    const response = await requestFn({
      $,
      accountId,
      listId,
      email,
      data: {
        email,
        name,
        tags,
        notes,
      },
    });

    $.export("$summary", `Successfully created/updated subscriber with email ${email}.`);

    return response;
  },
};
