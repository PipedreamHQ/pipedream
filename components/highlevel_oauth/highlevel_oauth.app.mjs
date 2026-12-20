import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "highlevel_oauth",
  propDefinitions: {
    locationId: {
      type: "string",
      label: "Location ID",
      description: "If not specified, defaults to the authenticated location.",
      optional: true,
    },
    contactId: {
      type: "string",
      label: "Contact ID",
      description: "The ID of the contact, e.g. `ocQHyuzHvysMo5N5VsXc`. Use **List Contact ID Options** with a name, email or phone number as the query to find it (the `value` field).",
      useQuery: true,
      async options({ query }) {
        const { contacts } = await this.searchContacts({
          params: {
            query,
            limit: 100,
            locationId: this.getLocationId(),
          },
        });
        return contacts?.map(({
          id, name, email,
        }) => ({
          label: name ?? email ?? id,
          value: id,
        }));
      },
    },
    campaignId: {
      type: "string",
      label: "Campaign ID",
      description: "The ID of the campaign to add contact to",
      async options() {
        const { campaigns } = await this.listCampaigns({
          params: {
            locationId: this.getLocationId(),
          },
        });
        return campaigns?.map(({
          id: value, name: label,
        }) => ({
          label,
          value,
        })) || [];
      },
    },
    workflowId: {
      type: "string",
      label: "Workflow ID",
      description: "The ID of the workflow, e.g. `78559bb3-b920-461e-b010-7b2a2816d2a9`. Use **List Workflow ID Options** to find it (the `value` field).",
      async options() {
        const { workflows } = await this.listWorkflows({
          params: {
            locationId: this.getLocationId(),
          },
        });
        return workflows?.map(({
          id: value, name: label,
        }) => ({
          label,
          value,
        })) || [];
      },
    },
    tags: {
      type: "string[]",
      label: "Tags",
      description: "One or more tag names, e.g. `customer`. Tags are matched by name.",
    },
  },
  methods: {
    getLocationId() {
      return this.$auth.locationId;
    },
    _baseUrl() {
      return "https://services.leadconnectorhq.com";
    },
    _makeRequest({
      $ = this,
      headers,
      ...otherOpts
    }) {
      return axios($, {
        baseURL: this._baseUrl(),
        headers: {
          ...headers,
          "Authorization": `Bearer ${this.$auth.oauth_access_token}`,
          "Version": "2021-07-28",
        },
        ...otherOpts,
      });
    },
    createContact(args = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/contacts/",
        ...args,
      });
    },
    updateContact({
      contactId, ...args
    }) {
      return this._makeRequest({
        method: "PUT",
        url: `/contacts/${contactId}`,
        ...args,
      });
    },
    upsertContact(args = {}) {
      return this._makeRequest({
        method: "POST",
        url: "/contacts/upsert",
        ...args,
      });
    },
    searchContacts(args = {}) {
      return this._makeRequest({
        url: "/contacts/",
        ...args,
      });
    },
    listCampaigns(args = {}) {
      return this._makeRequest({
        url: "/campaigns/",
        ...args,
      });
    },
    listFormSubmissions(args = {}) {
      return this._makeRequest({
        url: "/forms/submissions",
        ...args,
      });
    },
    addContactToCampaign({
      contactId, campaignId, ...args
    }) {
      return this._makeRequest({
        method: "POST",
        url: `/contacts/${contactId}/campaigns/${campaignId}`,
        ...args,
      });
    },
    listWorkflows(args = {}) {
      return this._makeRequest({
        url: "/workflows/",
        ...args,
      });
    },
    addTagsToContact({
      contactId, ...args
    }) {
      return this._makeRequest({
        method: "POST",
        url: `/contacts/${contactId}/tags`,
        ...args,
      });
    },
    removeTagsFromContact({
      contactId, ...args
    }) {
      return this._makeRequest({
        method: "DELETE",
        url: `/contacts/${contactId}/tags`,
        ...args,
      });
    },
    addContactToWorkflow({
      contactId, workflowId, ...args
    }) {
      return this._makeRequest({
        method: "POST",
        url: `/contacts/${contactId}/workflow/${workflowId}`,
        ...args,
      });
    },
    removeContactFromWorkflow({
      contactId, workflowId, ...args
    }) {
      return this._makeRequest({
        method: "DELETE",
        url: `/contacts/${contactId}/workflow/${workflowId}`,
        ...args,
      });
    },
    listBusinesses(args = {}) {
      return this._makeRequest({
        url: "/businesses/",
        ...args,
      });
    },
  },
};
