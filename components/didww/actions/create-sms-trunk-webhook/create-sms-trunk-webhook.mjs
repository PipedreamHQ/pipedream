import didww from "../../didww.app.mjs";
import { flatten } from "../../common/utils.mjs";

const DEFAULT_BODY = "{\"id\":\"{SMS_UUID}\",\"from\":\"{SMS_SRC_ADDR}\",\"to\":\"{SMS_DST_ADDR}\",\"text\":\"{SMS_TEXT}\",\"time\":\"{SMS_TIME}\"}";

export default {
  key: "didww-create-sms-trunk-webhook",
  name: "Create SMS Trunk (Webhook)",
  description: "Create an HTTP IN SMS trunk that forwards inbound SMS to a URL. Route numbers to it with **Assign DID to SMS Trunk**. The request body can use the placeholders `{SMS_UUID}` (unique message ID), `{SMS_SRC_ADDR}`, `{SMS_DST_ADDR}`, `{SMS_TEXT}`, `{SMS_TEXT_BASE64_ENCODED}` and `{SMS_TIME}`. [See the documentation](https://doc.didww.com/api3/2026-11-19/inventory-resources/sms-trunks/create-sms-trunk.html)",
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
      description: "A name for the trunk, e.g. `CRM webhook`. It must be unique among your SMS trunks.",
    },
    url: {
      type: "string",
      label: "URL",
      description: "The URL that receives each inbound SMS, e.g. a Pipedream HTTP trigger endpoint.",
    },
    httpMethod: {
      type: "string",
      label: "HTTP Method",
      description: "The HTTP method of the request.",
      options: [
        "post",
        "put",
        "get",
      ],
      default: "post",
    },
    body: {
      type: "string",
      label: "Body",
      description: "The JSON request body template, for `POST` and `PUT`. The default sends the message ID, sender, recipient, text and time.",
      optional: true,
      default: DEFAULT_BODY,
    },
    headers: {
      type: "object",
      label: "Headers",
      description: "Extra HTTP headers to send, e.g. an authorization header your endpoint checks.",
      optional: true,
    },
  },
  async run({ $ }) {
    const hasBody = this.httpMethod !== "get";
    const response = await this.didww.createSmsTrunk({
      $,
      data: {
        data: {
          type: "sms_trunks",
          attributes: {
            name: this.name,
            configuration: {
              type: "http_in",
              attributes: {
                url: this.url,
                http_method: this.httpMethod,
                headers: this.headers,
                body_type: hasBody
                  ? "json"
                  : null,
                body: hasBody
                  ? (this.body || DEFAULT_BODY)
                  : null,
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
