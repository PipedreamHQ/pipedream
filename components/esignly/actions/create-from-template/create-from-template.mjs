import esignly from '../../esignly.app.mjs';

export default {
  key: 'esignly-create-from-template',
  name: 'Send Agreement From Template',
  description: 'Create and send an eSignly electronic signature request from a template.',
  version: '0.0.1',
  type: 'action',
  props: {
    esignly,
    templateKey: { propDefinition: [esignly, 'templateKey'] },
    title: { type: 'string', label: 'Document Title' },
    signerRole: { type: 'string', label: 'Signer Role', default: 'Signer 1' },
    signerName: { type: 'string', label: 'Signer Name' },
    signerEmail: { type: 'string', label: 'Signer Email' },
    message: { type: 'string', label: 'Message', optional: true },
  },
  async run({ $ }) {
    const res = await this.esignly.createFromTemplate({
      $,
      data: {
        template_key: this.templateKey,
        title: this.title,
        message: this.message,
        chain: false,
        recipients: [{ role: this.signerRole, name: this.signerName, email: this.signerEmail }],
      },
    });
    $.export('$summary', `Sent eSignly signing request "${this.title}" to ${this.signerEmail}`);
    return res;
  },
};
