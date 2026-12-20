import common from "../../common/base.mjs";

export default {
  ...common,
  key: "highlevel_oauth-remove-contact-from-workflow",
  name: "Remove Contact from Workflow",
  description: "Removes a contact from a workflow, stopping any remaining steps for that contact. [See the documentation](https://marketplace.gohighlevel.com/docs/ghl/contacts/delete-contact-from-workflow)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    ...common.props,
    contactId: {
      propDefinition: [
        common.props.app,
        "contactId",
      ],
    },
    workflowId: {
      propDefinition: [
        common.props.app,
        "workflowId",
      ],
      description: "The ID of the workflow to remove the contact from",
    },
  },
  async run({ $ }) {
    const response = await this.app.removeContactFromWorkflow({
      $,
      contactId: this.contactId,
      workflowId: this.workflowId,
    });
    $.export("$summary", `Successfully removed contact with ID: ${this.contactId} from workflow with ID: ${this.workflowId}`);
    return response;
  },
};
