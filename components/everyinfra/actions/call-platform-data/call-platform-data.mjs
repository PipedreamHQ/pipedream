import everyinfra from "../../everyinfra.app.mjs";

export default {
  key: "everyinfra-call-platform-data",
  name: "Call Platform Data API",
  description: "Fetch structured public data from any of 126 platforms (944 APIs) behind one EveryInfra API key. [See the documentation](https://everyinfra.com/en/docs?ref=d1-pd-comp-b1)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    everyinfra,
    platform: {
      propDefinition: [
        everyinfra,
        "platform",
      ],
    },
    action: {
      propDefinition: [
        everyinfra,
        "action",
      ],
    },
    params: {
      type: "object",
      label: "Parameters",
      description: "Key-value parameters for the platform action (e.g. `{\"keyword\": \"coffee maker\"}`).",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.everyinfra.callPlatformData({
      $,
      data: {
        platform: this.platform,
        action: this.action,
        params: this.params || {},
      },
    });
    $.export("$summary", `Called EveryInfra ${this.platform}/${this.action}`);
    return response;
  },
};
