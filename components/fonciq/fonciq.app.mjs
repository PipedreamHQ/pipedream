import { APP_DESCRIPTION, API_KEY_HELP } from "./common/copy.mjs";
import { fonciqRequest } from "./common/api.mjs";

export default {
  type: "app",
  app: "fonciq",
  propDefinitions: {
    lot: {
      type: "string",
      label: "Numéro de lot / Lot number",
      description: "Numéro de lot du cadastre du Québec, ex. `1234567` (espaces ignorés). Utilisez **Find Lot** avec une adresse ou un matricule pour le trouver. / Québec cadastre lot number, e.g. `1234567` (spaces ignored). Use **Find Lot** with an address or matricule to find it.",
    },
    jobId: {
      type: "string",
      label: "Identifiant de tâche / Job ID",
      description: "Valeur du champ `job_id` renvoyée par une demande d'index du Registre, ex. `job_3f2a9c0e7b1d4e6f8a5b2c9d0e1f7a6b`. / Value of the `job_id` field returned by a registry index request, e.g. `job_3f2a9c0e7b1d4e6f8a5b2c9d0e1f7a6b`.",
    },
    documentId: {
      type: "string",
      label: "Identifiant de document / Document ID",
      description: "Champ `id` d'un élément de `documents` renvoyé par **Get Job**, ex. `42` (document de test). / The `id` of an item in `documents` returned by **Get Job**, e.g. `42` (test document).",
    },
  },
  methods: {
    _makeRequest($, opts) {
      return fonciqRequest($, this.$auth, opts);
    },
    async testConnection($) {
      return this._makeRequest($, {
        path: "/v1/platform/billing",
      });
    },
    getLot($, lot) {
      return this._makeRequest($, {
        path: `/v1/lots/${encodeURIComponent(lot)}`,
      });
    },
    resolveLots($, params) {
      return this._makeRequest($, {
        path: "/v1/lots/resolve",
        params,
      });
    },
    getJob($, jobId) {
      return this._makeRequest($, {
        path: `/v1/jobs/${encodeURIComponent(jobId)}`,
      });
    },
    getJobResults($, jobId) {
      return this._makeRequest($, {
        path: `/v1/jobs/${encodeURIComponent(jobId)}/results`,
      });
    },
    getDocumentEntries($, documentId) {
      return this._makeRequest($, {
        path: `/v1/documents/${encodeURIComponent(documentId)}/entries`,
      });
    },
    listWatches($) {
      return this._makeRequest($, {
        path: "/v1/watches",
      });
    },
    createWatch($, data, idempotencyKey) {
      return this._makeRequest($, {
        method: "POST",
        path: "/v1/watches",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        data,
      });
    },
  },
  description: `${APP_DESCRIPTION} ${API_KEY_HELP}`,
};
