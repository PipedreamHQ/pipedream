import cleanedweb from "../../cleanedweb.app.mjs";

export default {
  key: "cleanedweb-get-api-contract",
  name: "Get API Contract",
  description: "Get a catalog API endpoint's contract: its inputs (and which are required), the fields of each record and saved sample records. Nothing runs and nothing is charged. [See the documentation](https://cleanedweb.com/docs/catalog-apis/#read-the-contract)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    cleanedweb,
    apiId: {
      propDefinition: [
        cleanedweb,
        "apiId",
      ],
    },
    endpointId: {
      propDefinition: [
        cleanedweb,
        "endpointId",
        (c) => ({
          apiId: c.apiId,
        }),
      ],
    },
  },
  async run({ $ }) {
    const contract = await this.cleanedweb.getContract({
      $,
      apiId: this.apiId,
      endpointId: this.endpointId,
    });
    const required = contract.input_schema?.required ?? [];
    $.export("$summary", `Retrieved the contract${required.length
      ? ` (required inputs: ${required.join(", ")})`
      : " (no required inputs)"}`);
    return contract;
  },
};
