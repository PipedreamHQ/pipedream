import { axios } from '@pipedream/platform';
import crypto from 'crypto';

export default {
  type: 'app',
  app: 'esignly',
  propDefinitions: {
    templateKey: {
      type: 'string',
      label: 'Template',
      description: 'The eSignly reusable template key (for example, `tmpl_9f2a8b1c4d`). Retrieve available `template_key` values using the **List Templates** action or manage templates at https://acc.esignly.com/?pane=reusable-templates&ref=pipedream.',
      async options() {
        const res = await this.listTemplates();
        const list = Array.isArray(res) ? res : (res.templates || res.data || []);
        return list.map((t) => ({ label: t.title || t.name || t.template_key, value: t.template_key || t.id }));
      },
    },
    assignmentKey: {
      type: 'string',
      label: 'Assignment Key',
      description: 'The eSignly signing request assignment key (for example, `asgn_7c4d2e9a1b`). Retrieve `assignment_key` values from the **List Signing Requests** action or from the **Send Agreement From Template** response.',
    },
  },
  methods: {
    _headers(extra = {}) {
      const k = this.$auth.api_key;
      return { Authorization: `Bearer ${k}`, 'X-Api-Key': k, Accept: 'application/json', ...extra };
    },
    async _makeRequest({ $ = this, path, headers = {}, ...opts }) {
      try {
        return await axios($, { url: `https://acc.esignly.com${path}`, headers: this._headers(headers), ...opts });
      } catch (err) {
        if (err?.response?.status === 402) {
          throw new Error('eSignly signing credits exhausted. Upgrade your plan or add credits at https://acc.esignly.com/?pane=pricing&ref=pipedream_402');
        }
        throw err;
      }
    },
    listTemplates(args = {}) { return this._makeRequest({ path: '/api/v1/api/templates', ...args }); },
    createFromTemplate(args = {}) {
      const idempotencyKey = crypto.randomUUID();
      return this._makeRequest({
        method: 'POST',
        path: '/api/v1/api/signing-requests/from-template',
        headers: { 'Idempotency-Key': idempotencyKey },
        ...args,
        data: { idempotency_key: idempotencyKey, ...(args.data || {}) },
      });
    },
    listSigningRequests(args = {}) { return this._makeRequest({ path: '/api/v1/api/signing-requests', ...args }); },
    getSigningRequest({ assignmentKey, ...args }) {
      return this._makeRequest({ path: `/api/v1/api/signing-requests/${encodeURIComponent(assignmentKey)}`, ...args });
    },
  },
};
