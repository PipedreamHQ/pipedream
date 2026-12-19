import esignly from '../../esignly.app.mjs';

export default {
  key: 'esignly-list-signing-requests',
  name: 'List Signing Requests',
  description: 'List recent eSignly electronic signature requests and their completion statuses. [See the documentation](https://www.esignly.com/api-docs.html)',
  version: '0.0.1',
  ai: 'optimized',
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: 'action',
  props: {
    esignly,
  },
  async run({ $ }) {
    const res = await this.esignly.listSigningRequests({ $ });
    const count = Array.isArray(res) ? res.length : ((res?.signing_requests || res?.data || []).length);
    $.export('$summary', `Retrieved ${count} eSignly signing request(s)`);
    return res;
  },
};
