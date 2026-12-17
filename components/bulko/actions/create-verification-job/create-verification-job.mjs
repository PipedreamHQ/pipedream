import bulko from "../../bulko.app.mjs";
import { MAX_VERIFY_JOB_EMAILS } from "../../common/constants.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "bulko-create-verification-job",
  name: "Create Email Verification Job",
  description: "Start a bulk verification job for up to 100,000 addresses. Credits for unique addresses are reserved up front. Use **Get Email Verification Job** to check progress and fetch results. [See the documentation](https://bulko.io/api/v1/openapi.yaml)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    bulko,
    name: {
      type: "string",
      label: "Job Name",
      description: "A label to find this job later, for example `March leads`.",
      optional: true,
    },
    emails: {
      propDefinition: [
        bulko,
        "emails",
      ],
    },
  },
  async run({ $ }) {
    const emails = utils.requireEmails(this.emails, MAX_VERIFY_JOB_EMAILS);
    const { job } = await this.bulko.createVerifyJob({
      $,
      data: {
        emails,
        name: this.name,
      },
    });
    $.export("$summary", `Successfully created verification job ${job.id}`);
    return utils.flattenJob(job);
  },
};
