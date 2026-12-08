import didww from "../../didww.app.mjs";
import { flatten } from "../../common/utils.mjs";

export default {
  key: "didww-create-sip-trunk",
  name: "Create SIP Trunk",
  description: "Create a SIP Voice IN trunk that delivers inbound calls to a SIP host, such as a PBX or a voice AI platform (LiveKit, Vapi, Retell, ElevenLabs). Assign DIDs to it with **Assign DID to Voice IN Trunk**. [See the documentation](https://doc.didww.com/api3/2026-11-19/inventory-resources/voice-in-trunks/create-voice-in-trunk.html)",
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
      description: "A name for the trunk, e.g. `LiveKit inbound`. It must be unique among your Voice IN trunks.",
    },
    host: {
      type: "string",
      label: "Host",
      description: "The SIP host that receives the calls, e.g. `your-project.sip.livekit.cloud` or `sip.example.com`.",
    },
    port: {
      type: "integer",
      label: "Port",
      description: "The SIP port. Leave empty to resolve the host by DNS SRV (or A record).",
      optional: true,
    },
    username: {
      type: "string",
      label: "Username",
      description: "The user part of the Request-URI. `{DID}` is replaced by the called number in E.164 format; use `+{DID}` for +E.164.",
      default: "{DID}",
    },
    transportProtocolId: {
      type: "integer",
      label: "Transport",
      description: "The SIP signaling transport.",
      optional: true,
      options: [
        {
          label: "UDP",
          value: 1,
        },
        {
          label: "TCP",
          value: 2,
        },
        {
          label: "TLS",
          value: 3,
        },
      ],
    },
    authUser: {
      type: "string",
      label: "Auth Username",
      description: "The username DIDWW uses to authenticate to the SIP host, if the host requires digest authentication.",
      optional: true,
    },
    authPassword: {
      type: "string",
      label: "Auth Password",
      description: "The password DIDWW uses to authenticate to the SIP host.",
      optional: true,
      secret: true,
    },
    capacityLimit: {
      type: "integer",
      label: "Capacity Limit",
      description: "The maximum number of concurrent calls on this trunk.",
      optional: true,
      min: 1,
    },
    description: {
      type: "string",
      label: "Description",
      description: "A note about the trunk.",
      optional: true,
    },
  },
  async run({ $ }) {
    const configuration = {
      username: this.username,
      host: this.host,
      port: this.port ?? null,
    };
    if (this.transportProtocolId) {
      configuration.transport_protocol_id = this.transportProtocolId;
    }
    if (this.authUser || this.authPassword) {
      configuration.auth_enabled = true;
      configuration.auth_user = this.authUser;
      configuration.auth_password = this.authPassword;
    }

    const response = await this.didww.createVoiceInTrunk({
      $,
      data: {
        data: {
          type: "voice_in_trunks",
          attributes: {
            name: this.name,
            description: this.description,
            capacity_limit: this.capacityLimit,
            configuration: {
              type: "sip_configurations",
              attributes: configuration,
            },
          },
        },
      },
    });
    const trunk = flatten(response.data);
    if (trunk.configuration?.attributes?.auth_password) {
      trunk.configuration.attributes.auth_password = "********";
    }

    $.export("$summary", `Created SIP trunk "${trunk.name}" (${trunk.id})`);
    return trunk;
  },
};
