import fonciq from "../../fonciq.app.mjs";
import { APP_DESCRIPTION_FR, APP_DESCRIPTION_EN } from "../../common/copy.mjs";

export default {
  key: "fonciq-get-document-entries",
  name: "Get Document Entries",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  description: `${APP_DESCRIPTION_FR} Renvoie les lignes structurées d'un document Fonciq déjà livré. / ${APP_DESCRIPTION_EN} Returns the structured lines of a delivered Fonciq document.`,
  props: {
    fonciq,
    documentId: {
      propDefinition: [fonciq, "documentId"],
    },
  },
  async run({ $ }) {
    const documentId = (this.documentId || "").trim();
    if (!documentId) {
      throw new Error("documentId est requis. / documentId is required.");
    }
    const block = await this.fonciq.getDocumentEntries($, documentId);
    $.export("$summary", `Entries for ${documentId}`);
    return block;
  },
};


