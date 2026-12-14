import { ConfigurationError } from "@pipedream/platform";
import verdo from "../../verdo.app.mjs";

export default {
  key: "verdo-edit-decision",
  name: "Edit Decision",
  description: "Updates the question, description or options of a draft or active decision that this API key created. Changing the content voids the votes cast so far. [See the documentation](https://verdo.ink/docs/api)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    verdo,
    decisionId: {
      propDefinition: [
        verdo,
        "decisionId",
      ],
    },
    title: {
      type: "string",
      label: "Question",
      description: "The updated question, at most 140 characters, e.g. `Approve the Q1 vendor contract?`.",
      optional: true,
    },
    decisionDescription: {
      type: "string",
      label: "Description",
      description: "Updated context shown with the question, e.g. `Vendor raised the price by 8%`.",
      optional: true,
    },
    options: {
      type: "string[]",
      label: "Options",
      description: "The updated list of 2 to 10 answers, e.g. `Approve`, `Reject`. Replaces all current options.",
      optional: true,
    },
  },
  async run({ $ }) {
    const data = {};
    if (this.title) {
      if (this.title.length > 140) {
        throw new ConfigurationError("Question must be at most 140 characters.");
      }
      data.title = this.title;
    }
    if (this.decisionDescription) data.description = this.decisionDescription;
    if (this.options?.length) {
      const options = this.options.map((o) => String(o).trim()).filter(Boolean);
      if (options.length < 2 || options.length > 10) {
        throw new ConfigurationError("Options must list 2 to 10 answers.");
      }
      data.options = options;
    }
    if (!Object.keys(data).length) {
      throw new ConfigurationError("Provide at least one of Question, Description or Options.");
    }
    const response = await this.verdo.editDecision({
      $,
      decisionId: this.decisionId,
      data,
    });
    $.export("$summary", response.changed
      ? `Updated decision ${response.id}${response.votes_voided
        ? `; ${response.votes_voided} vote(s) voided`
        : ""}`
      : `Decision ${response.id} was already up to date`);
    return response;
  },
};
