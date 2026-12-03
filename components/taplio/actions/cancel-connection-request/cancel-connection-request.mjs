import taplio from "../../taplio.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "taplio-cancel-connection-request",
  name: "Cancel Connection Request",
  description: "Cancels a connection request that Taplio has queued but not sent yet. Requires the Pro plan. [See the documentation](https://api.taplio.com/#tag/Connections/paths/~1v1~1connections~1{username}~1cancel/post)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    taplio,
    username: {
      propDefinition: [
        taplio,
        "username",
      ],
    },
  },
  async run({ $ }) {
    const username = utils.toUsername(this.username);
    const { data } = await this.taplio.cancelConnectionRequest({
      $,
      username,
    });
    $.export("$summary", `Successfully cancelled the connection request to ${username}`);
    return data;
  },
};
