import { ConfigurationError } from "@pipedream/platform";
import bulko from "../../bulko.app.mjs";
import { MAX_IMPORT_EMAILS } from "../../common/constants.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "bulko-import-subscribers",
  name: "Import Subscribers",
  description: "Add up to 10,000 email addresses to a subscriber list. Invalid, duplicate and suppressed addresses are skipped and counted in the result. [See the documentation](https://bulko.io/api/v1/openapi.yaml)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    bulko,
    emails: {
      propDefinition: [
        bulko,
        "emails",
      ],
    },
    listName: {
      type: "string",
      label: "List Name",
      description: "Create a list with this name, or reuse an existing list with the same name. Provide this **or** Subscriber List ID.",
      optional: true,
    },
    subscriberListId: {
      propDefinition: [
        bulko,
        "subscriberListId",
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    const emails = utils.requireEmails(this.emails, MAX_IMPORT_EMAILS);
    if (!this.listName && !this.subscriberListId) {
      throw new ConfigurationError("Provide either **List Name** or **Subscriber List ID**.");
    }
    if (this.listName && this.subscriberListId) {
      throw new ConfigurationError("Provide only one of **List Name** or **Subscriber List ID**, not both.");
    }
    const { list } = await this.bulko.importSubscribers({
      $,
      data: {
        emails,
        ...(this.subscriberListId
          ? {
            subscriber_list_id: this.subscriberListId,
          }
          : {
            list_name: this.listName,
          }),
      },
    });
    $.export("$summary", `Imported ${list.added} subscribers into "${list.name}"`);
    return {
      list_id: list.id,
      list_name: list.name,
      added: list.added,
      invalid: list.invalid,
      duplicates: list.duplicates,
      suppressed: list.suppressed,
      total: list.total,
    };
  },
};
