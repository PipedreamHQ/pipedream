import fmcsaCarrierfeed from "../../fmcsa_carrierfeed.app.mjs";

export default {
  key: "fmcsa_carrierfeed-search-new-authorities",
  name: "Search New Authorities",
  description: "Search newly authorized US DOT / FMCSA motor carriers from the public FMCSA CarrierFeed preview by state, fleet tier, cargo, authority class, add date and keyword. Returns up to 60 carrier records with masked contact fields. [See the documentation](https://fmcsa.listingrail.com/docs)",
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
    fleetTier: {
      propDefinition: [
        fmcsaCarrierfeed,
        "fleetTier",
      ],
    },
    cargo: {
      propDefinition: [
        fmcsaCarrierfeed,
        "cargo",
      ],
    },
    authorityClass: {
      propDefinition: [
        fmcsaCarrierfeed,
        "authorityClass",
      ],
    },
    days: {
      propDefinition: [
        fmcsaCarrierfeed,
        "days",
      ],
    },
    search: {
      propDefinition: [
        fmcsaCarrierfeed,
        "search",
      ],
    },
    limit: {
      propDefinition: [
        fmcsaCarrierfeed,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.fmcsaCarrierfeed.searchNewAuthorities({
      $,
      state: this.state,
      fleetTier: this.fleetTier,
      cargo: this.cargo,
      authorityClass: this.authorityClass,
      days: this.days,
      search: this.search,
      limit: this.limit,
    });
    const carriers = response.carriers || [];
    $.export(
      "$summary",
      `Returned ${carriers.length} newly authorized motor carrier${carriers.length === 1
        ? ""
        : "s"} from FMCSA CarrierFeed`,
    );
    return carriers;
  },
};
