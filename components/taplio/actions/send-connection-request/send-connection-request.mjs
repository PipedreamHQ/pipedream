import taplio from "../../taplio.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "taplio-send-connection-request",
  name: "Send Connection Request",
  description: "Queues a LinkedIn connection request without a note. Taplio sends it on the account's sending schedule; it can be cancelled until then. Requires the Pro plan. [See the documentation](https://api.taplio.com/#tag/Connections/paths/~1v1~1connections/post)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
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
    const { data } = await this.taplio.sendConnectionRequest({
      $,
      data: {
        username,
      },
    });
    $.export("$summary", `Successfully queued a connection request to ${username}`);
    return data;
  },
};
