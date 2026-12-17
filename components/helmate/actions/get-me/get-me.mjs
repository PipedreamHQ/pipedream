import helmate from "../../helmate.app.mjs";

export default {
  key: "helmate-get-me",
  name: "Get Me",
  description: "Validate the Helmate API key and return account scopes. [See the documentation](https://helmate.ai/en/api).",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    helmate,
  },
  async run({ $ }) {
    const response = await this.helmate.getMe({
      $,
    });
    $.export("$summary", "Helmate API key is valid");
    return response;
  },
};
