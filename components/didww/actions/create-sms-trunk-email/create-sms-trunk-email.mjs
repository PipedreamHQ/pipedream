import didww from "../../didww.app.mjs";
import { flatten } from "../../common/utils.mjs";

export default {
  key: "didww-create-sms-trunk-email",
  name: "Create SMS Trunk (Email)",
  description: "Create an SMS to Email trunk that forwards inbound SMS to an email address. Route numbers to it with **Assign DID to SMS Trunk**. The subject and message can use the placeholders `{SMS_SRC_ADDR}`, `{SMS_DST_ADDR}`, `{SMS_TEXT}` and `{SMS_TIME}`. [See the documentation](https://doc.didww.com/api3/2026-11-19/inventory-resources/sms-trunks/create-sms-trunk.html)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    didww,
    name: {
      propDefinition: [
        didww,
        "trunkName",
      ],
      description: "A name for the trunk, e.g. `Support inbox`. It must be unique among your SMS trunks.",
    },
    sendTo: {
      type: "string",
      label: "Send To",
      description: "The email address that receives the messages.",
    },
    subject: {
      type: "string",
      label: "Subject",
      description: "The email subject template.",
      default: "New SMS from {SMS_SRC_ADDR}",
    },
    message: {
      type: "string",
      label: "Message",
      description: "The email body template.",
      default: "{SMS_TIME} {SMS_SRC_ADDR} -> {SMS_DST_ADDR}: {SMS_TEXT}",
    },
  },
  async run({ $ }) {
    const response = await this.didww.createSmsTrunk({
      $,
      data: {
        data: {
          type: "sms_trunks",
          attributes: {
            name: this.name,
            configuration: {
              type: "sms_to_email",
              attributes: {
                send_to: this.sendTo,
                subject: this.subject,
                message: this.message,
              },
            },
          },
        },
      },
    });
    const trunk = flatten(response.data);
    $.export("$summary", `Created SMS trunk "${trunk.name}" (${trunk.id})`);
    return trunk;
  },
};
