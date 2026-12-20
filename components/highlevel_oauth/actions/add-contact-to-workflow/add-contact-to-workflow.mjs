import common from "../../common/base.mjs";

export default {
  ...common,
  key: "highlevel_oauth-add-contact-to-workflow",
  name: "Add Contact to Workflow",
  description: "Enrolls an existing contact in a workflow. [See the documentation](https://marketplace.gohighlevel.com/docs/ghl/contacts/add-contact-to-workflow)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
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
      description: "The ID of the workflow to add the contact to",
    },
    eventStartTime: {
      type: "string",
      label: "Event Start Time",
      description: "The date and time the workflow's event-based steps are relative to, in ISO 8601 format, e.g. `2026-06-23T03:30:00+01:00`",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.app.addContactToWorkflow({
      $,
      contactId: this.contactId,
      workflowId: this.workflowId,
      data: {
        eventStartTime: this.eventStartTime,
      },
    });
    $.export("$summary", `Successfully added contact with ID: ${this.contactId} to workflow with ID: ${this.workflowId}`);
    return response;
  },
};
