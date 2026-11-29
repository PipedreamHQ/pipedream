import fonciq from "../../fonciq.app.mjs";
import { APP_DESCRIPTION_FR, APP_DESCRIPTION_EN } from "../../common/copy.mjs";

export default {
  key: "fonciq-find-lot",
  name: "Find Lot",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  description: `${APP_DESCRIPTION_FR} Recherche un lot par numéro, adresse ou matricule. Sans consultation du Registre. / ${APP_DESCRIPTION_EN} Find a lot by number, address, or matricule. Does not consult the registry.`,
  props: {
    fonciq,
    lot: {
      propDefinition: [fonciq, "lot"],
      optional: true,
    },
    address: {
      type: "string",
      label: "Adresse / Address",
      description: "Adresse civique au Québec, ex. `1000 rue De La Gauchetière O, Montréal`. / Québec civic address, e.g. `1000 rue De La Gauchetière O, Montréal`.",
      optional: true,
    },
    matricule: {
      type: "string",
      label: "Matricule / Matricule",
      description: "Matricule du rôle d'évaluation municipal, ex. `12345678900000000`. / Municipal assessment roll number, e.g. `12345678900000000`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const lot = (this.lot || "").trim();
    const address = (this.address || "").trim();
    const matricule = (this.matricule || "").trim();

    if (lot) {
      const profile = await this.fonciq.getLot($, lot);
      $.export("$summary", `Lot ${lot}`);
      return profile;
    }

    if (!address && !matricule) {
      throw new Error(
        "Indiquez lot, address ou matricule. / Provide lot, address, or matricule.",
      );
    }

    const resolved = await this.fonciq.resolveLots($, {
      ...(address ? { address } : {}),
      ...(matricule ? { matricule } : {}),
    });
    const lots = resolved.lots || [];
    $.export("$summary", `Found ${lots.length} lot(s)`);
    return lots;
  },
};


