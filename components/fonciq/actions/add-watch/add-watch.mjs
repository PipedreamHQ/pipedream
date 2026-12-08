import fonciq from "../../fonciq.app.mjs";
import { idempotencyKeyFor } from "../../common/utils.mjs";
import { APP_DESCRIPTION_FR, APP_DESCRIPTION_EN } from "../../common/copy.mjs";

export default {
  key: "fonciq-add-watch",
  name: "Add Watch",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  description: `${APP_DESCRIPTION_FR} Crée une surveillance sur un lot et envoie un webhook à chaque nouvelle inscription. Création non facturée; chaque index tiré ensuite par la surveillance est un document facturé au portefeuille Fonciq sur clé fq_live_. / ${APP_DESCRIPTION_EN} Creates a watch on a lot and sends a webhook on each new registration. Creating a watch is not billed; each later index pull is a document billed to the Fonciq wallet on fq_live_ keys.`,
  props: {
    fonciq,
    lot: {
      propDefinition: [fonciq, "lot"],
    },
    webhookUrl: {
      type: "string",
      label: "URL de webhook (https) / Webhook URL (https)",
      description: "URL https qui reçoit les webhooks signés, ex. `https://eo1a2b3c4d.m.pipedream.net`. / https URL that receives the signed webhooks, e.g. `https://eo1a2b3c4d.m.pipedream.net`.",
    },
    cadence: {
      type: "string",
      label: "Cadence / Cadence",
      description: "Fréquence de vérification du lot, ex. `weekly`. / How often the lot is checked, e.g. `weekly`.",
      options: ["weekly", "daily"],
      default: "weekly",
      optional: true,
    },
    rfAccountId: {
      type: "string",
      label: "Compte Registre (optionnel) / Registry account (optional)",
      description: "Identifiant de votre compte Registre foncier relié à Fonciq, ex. `rfa_8c1e5f2a9b3d4c7e6f0a1b2c3d4e5f6a`. / ID of your Registre foncier account linked to Fonciq, e.g. `rfa_8c1e5f2a9b3d4c7e6f0a1b2c3d4e5f6a`.",
      optional: true,
    },
    idempotencyKey: {
      type: "string",
      label: "Clé d'idempotence (optionnel) / Idempotency key (optional)",
      description: "Valeur stable qui identifie cette création, ex. `{{steps.trigger.context.id}}`, une clé par demande. Une reprise avec la même clé ne crée pas une deuxième surveillance, mais seulement pendant la fenêtre d'idempotence de 24 heures : une reprise après ce délai peut créer une autre surveillance. Vide : clé dérivée du lot, de l'URL, de la cadence et du compte. / Stable value identifying this creation, e.g. `{{steps.trigger.context.id}}`, one key per request. A retry with the same key does not create a second watch, but only within the 24-hour idempotency window: a retry after that window may create another watch. Empty: key derived from lot, URL, cadence and account.",
      optional: true,
    },
  },
  async run({ $ }) {
    const lot = (this.lot || "").trim();
    const url = (this.webhookUrl || "").trim();
    if (!lot || !url || !url.toLowerCase().startsWith("https://")) {
      throw new Error(
        "lot et webhookUrl (https) sont requis. / lot and webhookUrl (https) are required.",
      );
    }

    const body = {
      lot,
      url,
      cadence: this.cadence || "weekly",
    };
    if (this.rfAccountId) {
      body.rf_account_id = this.rfAccountId;
    }

    const idempotencyKey = (this.idempotencyKey || "").trim()
      || idempotencyKeyFor("watch", body);
    const watch = await this.fonciq.createWatch($, body, idempotencyKey);
    $.export("$summary", `Watch on lot ${lot}`);
    return watch;
  },
};


