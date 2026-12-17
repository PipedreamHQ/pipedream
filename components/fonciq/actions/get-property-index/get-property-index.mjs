import fonciq from "../../fonciq.app.mjs";
import {
  APP_DESCRIPTION_FR,
  APP_DESCRIPTION_EN,
  PAID_WALLET_FR,
  PAID_WALLET_EN,
} from "../../common/copy.mjs";

export default {
  key: "fonciq-get-property-index",
  name: "Get Property Index",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  description: `${APP_DESCRIPTION_FR} Renvoie les lignes structurées de l'index des immeubles à partir d'une demande terminée, d'un document livré ou du profil stocké d'un lot. Ne commande rien : un nouveau tirage au Registre est une demande séparée (${PAID_WALLET_FR}). / ${APP_DESCRIPTION_EN} Returns the structured lines of the land index from a finished request, a delivered document, or a lot's stored profile. Orders nothing: a fresh registry pull is a separate request (${PAID_WALLET_EN}).`,
  props: {
    fonciq,
    jobId: {
      propDefinition: [fonciq, "jobId"],
      optional: true,
    },
    documentId: {
      propDefinition: [fonciq, "documentId"],
      optional: true,
    },
    lot: {
      propDefinition: [fonciq, "lot"],
      optional: true,
      description: "Lot dont on lit le profil stocké, ex. `1234567`. Utilisez **Find Lot** pour le trouver. / Lot whose stored profile is read, e.g. `1234567`. Use **Find Lot** to find it.",
    },
  },
  async run({ $ }) {
    const jobId = (this.jobId || "").trim();
    const documentId = (this.documentId || "").trim();
    const lot = (this.lot || "").trim();

    if (jobId) {
      const results = await this.fonciq.getJobResults($, jobId);
      const blocks = results.indexes || (results.index ? [results.index] : []);
      $.export("$summary", `Job results for ${jobId}`);
      return blocks.map((block) => ({ ...block, source: "job", job_id: jobId }));
    }

    if (documentId) {
      const block = await this.fonciq.getDocumentEntries($, documentId);
      $.export("$summary", `Document entries for ${documentId}`);
      return [{ ...block, source: "document", document_id: documentId }];
    }

    if (lot) {
      const profile = await this.fonciq.getLot($, lot);
      $.export("$summary", `Stored index for lot ${lot}`);
      return [
        {
          lot: profile.lot,
          entries: profile?.registre?.entries || [],
          inscriptions: profile?.registre?.inscriptions || [],
          source: "stored",
        },
      ];
    }

    throw new Error(
      "Indiquez jobId, documentId ou lot. / Provide jobId, documentId, or lot.",
    );
  },
};


