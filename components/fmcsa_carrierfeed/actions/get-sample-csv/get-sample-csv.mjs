import fmcsaCarrierfeed from "../../fmcsa_carrierfeed.app.mjs";

export default {
  key: "fmcsa_carrierfeed-get-sample-csv",
  name: "Get Sample CSV",
  description: "Download up to 25 live sample carrier rows from the public FMCSA CarrierFeed CSV sample with phone, email, officer and street address fields, optionally filtered to one US state. Returns parsed carrier objects. [See the documentation](https://fmcsa.listingrail.com/docs)",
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
    state: {
      propDefinition: [
        fmcsaCarrierfeed,
        "state",
      ],
    },
    sampleLimit: {
      propDefinition: [
        fmcsaCarrierfeed,
        "sampleLimit",
      ],
    },
  },
  async run({ $ }) {
    const carriers = await this.fmcsaCarrierfeed.getSampleCsv({
      $,
      state: this.state,
      limit: this.sampleLimit,
    });
    const stateNote = this.state && this.state !== "all"
      ? ` in ${this.state}`
      : "";
    $.export(
      "$summary",
      `Returned ${carriers.length} sample carrier row${carriers.length === 1
        ? ""
        : "s"}${stateNote} from FMCSA CarrierFeed`,
    );
    return carriers;
  },
};
