import sequenzy from "../../sequenzy.app.mjs";

export default {
  key: "sequenzy-get-subscriber",
  name: "Get Subscriber",
  description: "Retrieve a subscriber's full profile by email address, including tags, list memberships, custom attributes, sequence enrollments, and engagement statistics. [See the documentation](https://docs.sequenzy.com/api-reference/subscribers/get)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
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
  },
  async run({ $ }) {
    const response = await this.sequenzy.getSubscriber({
      $,
      email: this.email,
    });

    $.export("$summary", `Successfully retrieved subscriber ${this.email}`);

    return response;
  },
};
