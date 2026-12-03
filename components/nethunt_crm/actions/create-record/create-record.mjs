import { ConfigurationError } from "@pipedream/platform";
import nethuntCrm from "../../nethunt_crm.app.mjs";

export default {
  key: "nethunt_crm-create-record",
  name: "Create Record",
  description: "Creates a new record. [See legacy docs](https://nethunt.com/integration-api#create-record) and [v2 docs](https://nethunt.com/api/v2/docs#tag/records/POST/api/v2/folders/{folderId}/records)",
  version: "0.1.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    nethuntCrm,
    folderId: {
      propDefinition: [
        nethuntCrm,
        "folderId",
      ],
    },
    timeZone: {
      type: "string",
      label: "Time Zone",
      description: "The user time zone. Refer to the Timezone database name [here](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones), e.g. `America/New_York`. Required for legacy API keys; ignored for `nh_live_` keys.",
      optional: true,
    },
    fields: {
      type: "object",
      label: "Fields",
      description: "The name and values to set on the record. You can use Get Record action to get a record of the same record type to know which fields are available.",
    },
  },
  async run({ $ }) {
    if (!this.nethuntCrm._isV2() && !this.timeZone) {
      throw new ConfigurationError("**Time Zone** is required for legacy API keys.");
    }
    const fields = typeof this.fields === "string"
      ? JSON.parse(this.fields)
      : this.fields;

    const response = await this.nethuntCrm.createRecord({
      $,
      folderId: this.folderId,
      data: {
        timeZone: this.timeZone,
        fields,
      },
    });

    $.export("$summary", "Successfully created record");

    return response;
  },
};
