import meetstreamAi from "../../meetstream_ai.app.mjs";

export default {
  key: "meetstream_ai-create-mia-agent",
  name: "Create MIA Agent",
  description: "Creates a reusable voice agent configuration. Use the returned agent_config_id in Create Bot to join a meeting. [See the documentation](https://docs.meetstream.ai/guides/mia/mia-api-guide)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    meetstreamAi,
    agentName: {
      type: "string",
      label: "Agent Name",
      description: "Display name for the configuration",
    },
    mode: {
      type: "string",
      label: "Mode",
      description: "Agent operating mode",
      options: [
        "pipeline",
        "realtime",
      ],
      default: "pipeline",
    },
    model: {
      type: "object",
      label: "Model",
      description: "Model configuration including provider and system_prompt. Pipeline mode also requires model.",
    },
    voice: {
      type: "object",
      label: "Voice",
      description: "Pipeline voice configuration including provider and voice_id",
      optional: true,
    },
    transcriber: {
      type: "object",
      label: "Transcriber",
      description: "Pipeline speech-to-text configuration including provider",
      optional: true,
    },
  },
  async run({ $ }) {
    if (this.mode === "pipeline" && (!this.voice || !this.transcriber)) {
      throw new Error("Pipeline mode requires both Voice and Transcriber.");
    }
    const result = await this.meetstreamAi.createAgentConfig({
      $,
      data: {
        agent_name: this.agentName,
        mode: this.mode,
        model: this.model,
        voice: this.voice,
        transcriber: this.transcriber,
      },
    });
    $.export("$summary", `Created MIA agent configuration ${result.agent_config_id}`);
    return result;
  },
};
