import zerobounce from "../../zerobounce.app.mjs";

export default {
  key: "zerobounce-ai-scoring",
  name: "AI Scoring",
  description: "Returns ZeroBounce's AI quality score for an email address: how likely it is to be valid and engaged. [See the documentation](https://www.zerobounce.net/docs/ai-scoring-api/single-email-scoring)",
  version: "0.0.3",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    zerobounce,
    email: {
      propDefinition: [
        zerobounce,
        "email",
      ],
      description: "The email address to score",
    },
  },
  async run({ $ }) {
    const response = await this.zerobounce.getReliabilityScore({
      $,
      params: {
        email: this.email,
      },
    });
    $.export("$summary", `AI score for ${this.email}: ${response.score}`);
    return response;
  },
};
