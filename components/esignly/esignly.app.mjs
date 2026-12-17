import { axios } from '@pipedream/platform';

export default {
  type: 'app',
  app: 'esignly',
  propDefinitions: {
    templateKey: {
      type: 'string',
      label: 'Template',
      description: 'Select an eSignly reusable template (manage templates at https://acc.esignly.com/?pane=reusable-templates&ref=pipedream).',
      async options() {
        const res = await this.listTemplates();
        const list = Array.isArray(res) ? res : (res.templates || res.data || []);
        return list.map((t) => ({ label: t.title || t.name || t.template_key, value: t.template_key || t.id }));
      },
    },
    assignmentKey: {
      type: 'string',
      label: 'Assignment Key',
      description: 'The eSignly signing request assignment key.',
    },
  },
  methods: {
    _headers() {
      const k = this.$auth.api_key;
      return { Authorization: `Bearer ${k}`, 'X-Api-Key': k, Accept: 'application/json' };
    },
    async _makeRequest({ $ = this, path, ...opts }) {
      try {
        return await axios($, { url: `https://acc.esignly.com${path}`, headers: this._headers(), ...opts });
      } catch (err) {
        if (err?.response?.status === 402) {
          throw new Error('eSignly signing credits exhausted. Upgrade your plan or add credits at https://acc.esignly.com/?pane=pricing&ref=pipedream_402');
        }
        throw err;
      }
    },
    listTemplates(args = {}) { return this._makeRequest({ path: '/api/v1/api/templates', ...args }); },
    createFromTemplate(args = {}) { return this._makeRequest({ method: 'POST', path: '/api/v1/api/signing-requests/from-template', ...args }); },
    listSigningRequests(args = {}) { return this._makeRequest({ path: '/api/v1/api/signing-requests', ...args }); },
    getSigningRequest({ assignmentKey, ...args }) {
      return this._makeRequest({ path: `/api/v1/api/signing-requests/${encodeURIComponent(assignmentKey)}`, ...args });
    },
  },
};
