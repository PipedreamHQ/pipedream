import taplio from "../../taplio.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "taplio-get-connection-request",
  name: "Get Connection Request",
  description: "Gets a connection request sent through Taplio with its status. Requires the Pro plan. [See the documentation](https://api.taplio.com/#tag/Connections/paths/~1v1~1connections~1{username}/get)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
    const { data } = await this.taplio.getConnectionRequest({
      $,
      username,
    });
    $.export("$summary", `Successfully retrieved the connection request to ${username} (${data?.status})`);
    return data;
  },
};
