import sequenzy from "../../sequenzy.app.mjs";
import { parseObject } from "../../common/utils.mjs";

export default {
  key: "sequenzy-add-subscriber",
  name: "Add Subscriber",
  description: "Create a new subscriber or update an existing subscriber in Sequenzy with profile fields, tags, list memberships, and custom attributes. Use **List Lists** to find valid list IDs. [See the documentation](https://docs.sequenzy.com/api-reference/subscribers/create)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    sequenzy,
    email: {
      propDefinition: [
        sequenzy,
        "email",
      ],
    },
    firstName: {
      type: "string",
      label: "First Name",
      description: "The subscriber's first name, e.g. `Jane`.",
      optional: true,
    },
    lastName: {
      type: "string",
      label: "Last Name",
      description: "The subscriber's last name, e.g. `Doe`.",
      optional: true,
    },
    externalId: {
      propDefinition: [
        sequenzy,
        "externalId",
      ],
    },
    tags: {
      type: "string[]",
      label: "Tags",
      description: "An array of tag names to apply to the subscriber, e.g. `[\"newsletter\", \"vip\"]`.",
      optional: true,
    },
    lists: {
      propDefinition: [
        sequenzy,
        "lists",
      ],
    },
    customAttributes: {
      type: "object",
      label: "Custom Attributes",
      description: "Key-value pairs of custom subscriber attributes, e.g. `{\"plan\": \"pro\", \"company\": \"Acme\"}`.",
      optional: true,
    },
    duplicateStrategy: {
      type: "string",
      label: "Duplicate Strategy",
      description: "How to handle an existing subscriber. One of `skip`, `merge`, or `overwrite`, e.g. `merge`. Defaults to `skip`.",
      options: [
        "skip",
        "merge",
        "overwrite",
      ],
      optional: true,
    },
    enrollInSequences: {
      type: "boolean",
      label: "Enroll in Sequences",
      description: "Whether to enroll the subscriber in matching automation sequences, e.g. `true`. Defaults to `true`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const customAttributes = parseObject(this.customAttributes, "Custom Attributes");

    const response = await this.sequenzy.addSubscriber({
      $,
      data: {
        email: this.email,
        firstName: this.firstName,
        lastName: this.lastName,
        externalId: this.externalId,
        tags: this.tags,
        lists: this.lists,
        customAttributes,
        duplicateStrategy: this.duplicateStrategy,
        enrollInSequences: this.enrollInSequences,
      },
    });

    const subscriberId = response?.subscriber?.id;
    const summaryTarget = subscriberId
      ? `${this.email} (ID: ${subscriberId})`
      : this.email;
    $.export("$summary", `Successfully added subscriber ${summaryTarget}`);

    return response;
  },
};
