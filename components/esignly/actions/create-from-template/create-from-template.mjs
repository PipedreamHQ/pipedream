import esignly from '../../esignly.app.mjs';

export default {
  key: 'esignly-create-from-template',
  name: 'Send Agreement From Template',
  description: 'Create and send an eSignly electronic signature request from a template. [See the documentation](https://www.esignly.com/api-docs.html)',
  version: '0.0.1',
  ai: 'optimized',
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: 'action',
  props: {
    esignly,
    templateKey: { propDefinition: [esignly, 'templateKey'] },
    title: {
      type: 'string',
      label: 'Document Title',
      description: 'The title displayed to recipients on the signing request and completed PDF (for example, `Mutual NDA — Acme Corp`).',
    },
    signerRole: {
      type: 'string',
      label: 'Signer Role',
      description: 'The role name matching a recipient role configured in the selected template (for example, `Signer 1` or `Client`). Find template roles via the **List Templates** action or inside your template settings in eSignly.',
      default: 'Signer 1',
    },
    signerName: {
      type: 'string',
      label: 'Signer Name',
      description: 'The full name of the recipient who will sign the agreement (for example, `Jane Doe`).',
    },
    signerEmail: {
      type: 'string',
      label: 'Signer Email',
      description: 'The email address where eSignly will deliver the signing invitation (for example, `jane@acme.com`).',
    },
    message: {
      type: 'string',
      label: 'Message',
      description: 'An optional custom note included in the signing invitation email (for example, `Please review and sign by Friday.`).',
      optional: true,
    },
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
