// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/aweber/scopes.yaml.
// scopes:
//   calls:
//     - call: POST /1.0/accounts/{accountId}/lists/{listId}/subscribers
//       requires: [[subscriber.write]]
//   option_props: [accountId, listId]
//   requires: [[subscriber.write]]
//   confidence: verified

import aweberApp from "../../aweber.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "aweber-add-subscriber",
  name: "Add Subscriber",
  description: "Add subscribers to the specified account and list. [See the docs here](https://api.aweber.com/#tag/Subscribers/paths/~1accounts~1{accountId}~1lists~1{listId}~1subscribers/post).",
  type: "action",
  version: "0.0.5",
  annotations: {
    destructiveHint: false,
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
      type: "string",
      label: "Email",
      description: "The subscriber's email address",
    },
    name: {
      propDefinition: [
        aweberApp,
        "subscriberName",
      ],
    },
    tags: {
      propDefinition: [
        aweberApp,
        "subscriberTags",
      ],
    },
  },
  async run({ $ }) {
    const {
      accountId,
      listId,
      email,
      name,
    } = this;

    const tags = utils.parse(this.tags);

    await this.aweberApp.addSubscriber({
      $,
      accountId,
      listId,
      data: {
        email,
        name,
        tags,
      },
    });

    $.export("$summary", `Successfully added subscriber with email ${email}.`);
  },
};
