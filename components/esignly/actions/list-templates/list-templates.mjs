import esignly from '../../esignly.app.mjs';

export default {
  key: 'esignly-list-templates',
  name: 'List Templates',
  description: 'List available eSignly reusable signing templates and their template keys and roles. [See the documentation](https://www.esignly.com/api-docs.html)',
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
    const res = await this.esignly.listTemplates({ $ });
    const count = Array.isArray(res) ? res.length : ((res?.templates || res?.data || []).length);
    $.export('$summary', `Retrieved ${count} eSignly template(s)`);
    return res;
  },
};
