import agentapigate from "../../agentapigate.app.mjs";

export default {
  key: "agentapigate-get-account-balance",
  name: "Get Account Balance",
  description: "Retrieve your non-expiring AgentAPIGate USD credit balance and key rate limits ($0.00 cost). [See the documentation](https://agentapigate.ai/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    agentapigate,
  },
  async run({ $ }) {
    const response = await this.agentapigate.getAccountBalance({
      $,
    });
    $.export("$summary", "Successfully retrieved AgentAPIGate USD account balance");
    return response;
  },
};
