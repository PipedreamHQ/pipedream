import fonciq from "../../fonciq.app.mjs";
import { APP_DESCRIPTION_FR, APP_DESCRIPTION_EN } from "../../common/copy.mjs";

export default {
  key: "fonciq-document-completed",
  name: "Document Completed",
  version: "0.0.1",
  type: "source",
  description: `Emit new event when a registry request finishes successfully. ${APP_DESCRIPTION_FR} Fournissez le job_id d'une demande d'index ou d'un lot de demandes. / ${APP_DESCRIPTION_EN} Pass the job_id of an index request or of a batch.`,
  dedupe: "unique",
  props: {
    fonciq,
    db: "$.service.db",
    jobId: {
      propDefinition: [fonciq, "jobId"],
    },
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: 5 * 60,
      },
    },
  },
  hooks: {
    async deploy() {},
    async deactivate() {},
  },
  methods: {
    async loadLastStatus() {
      return this.db.get("lastStatus");
    },
    async saveLastStatus(status) {
      await this.db.set("lastStatus", status);
    },
  },
  async run({ $ }) {
    const jobId = (this.jobId || "").trim();
    if (!jobId) {
      throw new Error("jobId est requis. / jobId is required.");
    }

    const job = await this.fonciq.getJob($, jobId);
    const prev = await this.loadLastStatus();

    if (job.status === "succeeded" && prev !== "succeeded") {
      this.$emit(job, {
        id: job.id || jobId,
        summary: `Document terminé / Document completed: ${jobId}`,
        ts: Date.now(),
      });
    }

    // Saved after the emit: a failed run re-checks instead of skipping the event.
    await this.saveLastStatus(job.status);
  },
};


