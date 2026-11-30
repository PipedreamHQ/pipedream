import { ConfigurationError } from "@pipedream/platform";
import pipedriveApp from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-merge-deals",
  name: "Merge Deals",
  description: "Merges one deal into another in Pipedrive: the deal `dealId` is merged into `targetDealId`, which is kept, and the merged deal is removed. Use it to clean up duplicate deals for the same opportunity. Get both IDs with **List Deals**, and compare them first with **Get Deal**, because a merge cannot be undone. To merge contacts use **Merge Persons** instead. Returns the resulting deal. Example: dealId=`319`, targetDealId=`318` → deal 319 is merged into deal 318, and deal 318 is returned. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Deals#mergeDeals)",
  version: "0.0.11",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    pipedriveApp,
    dealId: {
      propDefinition: [
        pipedriveApp,
        "dealId",
      ],
      description: "The ID of the duplicate deal to merge into the target; this deal is removed. Use **List Deals** to get it, e.g. `319`.",
      optional: false,
    },
    targetDealId: {
      propDefinition: [
        pipedriveApp,
        "dealId",
      ],
      label: "Target Deal ID",
      description: "The ID of the deal to keep; the other deal is merged into it. Use **List Deals** to get it, e.g. `318`. Must be different from `dealId`.",
      optional: false,
    },
  },
  methods: {
    mergeDeals({
      id, ...opts
    }) {
      const dealsApi = this.pipedriveApp.api("DealsApi");
      return dealsApi.mergeDeals({
        id,
        MergeDealsRequest: opts,
      });
    },
  },
  async run({ $ }) {
    if (String(this.dealId) === String(this.targetDealId)) {
      throw new ConfigurationError("`dealId` and `targetDealId` must be different deals.");
    }
    const { data } = await this.mergeDeals({
      id: this.dealId,
      merge_with_id: this.targetDealId,
    });

    $.export("$summary", `Successfully merged deals with IDs ${this.dealId} and ${this.targetDealId}`);

    return data;
  },
};
