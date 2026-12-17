import bulko from "../../bulko.app.mjs";
import { RESULTS_PAGE_SIZE } from "../../common/constants.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "bulko-get-verification-job",
  name: "Get Email Verification Job",
  description: "Get the status and counts of a bulk verification job, and optionally its per-address results. [See the documentation](https://bulko.io/api/v1/openapi.yaml)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    bulko,
    jobId: {
      propDefinition: [
        bulko,
        "jobId",
      ],
    },
    includeResults: {
      type: "boolean",
      label: "Include Results",
      description: "Also return the per-address results. Results are complete only when the job status is `completed`.",
      optional: true,
      default: false,
    },
    resultStatus: {
      propDefinition: [
        bulko,
        "verifyStatus",
      ],
    },
    maxResults: {
      propDefinition: [
        bulko,
        "maxResults",
      ],
    },
  },
  async run({ $ }) {
    const { job } = await this.bulko.getVerifyJob({
      $,
      jobId: this.jobId.trim(),
    });
    const summary = utils.flattenJob(job);
    if (!this.includeResults) {
      $.export("$summary", `Job ${job.id} is ${job.status} (${job.progress}%)`);
      return summary;
    }
    const results = [];
    let page = 1;
    while (!this.maxResults || results.length < this.maxResults) {
      const { items = [] } = await this.bulko.getVerifyJobResults({
        $,
        jobId: this.jobId.trim(),
        params: {
          page,
          per_page: RESULTS_PAGE_SIZE,
          status: this.resultStatus,
        },
      });
      results.push(...items);
      if (items.length < RESULTS_PAGE_SIZE) {
        break;
      }
      page++;
    }
    const limited = this.maxResults
      ? results.slice(0, this.maxResults)
      : results;
    $.export("$summary", `Job ${job.id} is ${job.status}; retrieved ${limited.length} results`);
    return {
      ...summary,
      results: limited,
    };
  },
};
