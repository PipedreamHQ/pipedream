import usenadia from "../../usenadia.app.mjs";
import { toIsoDate } from "../../common/utils.mjs";

export default {
  key: "usenadia-find-free-slot",
  name: "Find Free Slot",
  description: "Get the next free time slot in a channel's posting schedule, in UTC. [See the documentation](https://usenadia.com/docs/public-api/integrations/overview#next-free-slot)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    usenadia,
    workspaceId: {
      propDefinition: [
        usenadia,
        "workspaceId",
      ],
    },
    channelId: {
      propDefinition: [
        usenadia,
        "channelId",
        (c) => ({
          workspaceId: c.workspaceId,
        }),
      ],
    },
  },
  async run({ $ }) {
    const response = await this.usenadia.findFreeSlot({
      $,
      channelId: this.channelId,
    });
    // The route answers the date in UTC without a zone.
    const date = toIsoDate(response.date, "Free slot");
    $.export("$summary", `The next free slot is ${date}`);
    return {
      ...response,
      date,
    };
  },
};
