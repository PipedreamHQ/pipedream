import esignly from '../../esignly.app.mjs';

export default {
  key: 'esignly-get-signing-request',
  name: 'Get Signing Request Status',
  description: 'Retrieve live signing status, recipient progress, and audit metadata for an eSignly signing request.',
  version: '0.0.1',
  type: 'action',
  props: {
    esignly,
    assignmentKey: { propDefinition: [esignly, 'assignmentKey'] },
  },
  async run({ $ }) {
    const res = await this.esignly.getSigningRequest({ $, assignmentKey: this.assignmentKey });
    $.export('$summary', `Fetched status for eSignly signing request ${this.assignmentKey}`);
    return res;
  },
};
