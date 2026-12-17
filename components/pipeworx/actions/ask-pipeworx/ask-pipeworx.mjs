import app from "../../pipeworx.app.mjs";

export default {
  key: "pipeworx-ask-pipeworx",
  name: "Ask Pipeworx",
  description: "Ask a plain-language question about public data (SEC filings, economic series, drugs, patents, weather, and more). Pipeworx picks the right source, runs it, and returns the answer with its provenance. An API key is optional. [See the documentation](https://pipeworx.io/docs)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    question: {
      propDefinition: [
        app,
        "question",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.askPipeworx({
      $,
      question: this.question,
    });
    $.export("$summary", "Successfully asked Pipeworx");
    return response;
  },
};
