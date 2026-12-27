import fmcsaCarrierfeed from "../../fmcsa_carrierfeed.app.mjs";

export default {
  key: "fmcsa_carrierfeed-lookup-carrier",
  name: "Lookup Carrier by USDOT",
  description: "Look up one US DOT / FMCSA motor carrier by USDOT number and return its legal name, address, fleet size, cargo flags, authority class and masked contacts. [See the documentation](https://fmcsa.listingrail.com/usdot-lookup)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    fmcsaCarrierfeed,
    dotNumber: {
      propDefinition: [
        fmcsaCarrierfeed,
        "dotNumber",
      ],
    },
  },
  async run({ $ }) {
    const carrier = await this.fmcsaCarrierfeed.getCarrier({
      $,
      dotNumber: this.dotNumber,
    });
    $.export(
      "$summary",
      `Found carrier ${carrier.legal_name} (USDOT ${carrier.dot_number}) in ${carrier.phy_city}, ${carrier.phy_state}`,
    );
    return carrier;
  },
};
