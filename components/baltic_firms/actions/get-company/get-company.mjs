import app from "../../baltic_firms.app.mjs";

export default {
  key: "baltic_firms-get-company",
  name: "Get Company",
  description: "Get the register record of one Lithuanian, Latvian or Estonian company by its registration code: status, legal form, address, VAT codes, industry, employees, revenue, profit and share capital. [See the documentation](https://www.balticfirms.eu/en/developers)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    country: {
      propDefinition: [
        app,
        "country",
      ],
    },
    registrationCode: {
      propDefinition: [
        app,
        "registrationCode",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.getCompany({
      $,
      country: this.country,
      registrationCode: this.registrationCode.trim(),
    });
    $.export("$summary", `Retrieved company ${response.name} (${response.country}, ${response.id})`);
    return response;
  },
};
