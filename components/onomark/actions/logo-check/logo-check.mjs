import onomark from "../../onomark.app.mjs";
import { sleep } from "../../common/utils.mjs";

// Logo checks are delivered asynchronously: the API charges 200 credits,
// queues the comparison and answers with a usage_id. The stored result is
// collected through the delivery protocol (Recover Result). Most results are
// ready in about a minute; the public notice caps the wait at 15 minutes, so
// this action polls every 20 seconds up to that cap.
const POLL_INTERVAL_MS = 20000;
const MAX_WAIT_MS = 15 * 60 * 1000;

export default {
  key: "onomark-logo-check",
  name: "Logo Check",
  description: "Compare a name and a logo against the trademark register of the US or the EU. Only these two registers are checked, because official logo images are retrieved and compared only where a verified official logo source exists; any other market is rejected before charging. The check runs asynchronously: this action charges 200 credits, waits for the comparison (about a minute, up to 15 minutes) and returns the full result. If the check cannot be completed, the charge is refunded in full automatically. If your workflow times out first, the result stays stored for 7 days under the exported `usage_id` — fetch it with the **Recover Result** action. [See the documentation](https://onomark.com/developers/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    onomark,
    name: {
      propDefinition: [
        onomark,
        "name",
      ],
      label: "Name",
      description: "The name to examine (minimum 2 characters). Example: `lumara`",
    },
    country: {
      type: "string",
      label: "Country",
      description: "Register to check. Official logo images are retrieved and compared only where a verified official logo source exists — today the US and the EU; any other market is rejected before charging",
      options: [
        {
          label: "United States",
          value: "US",
        },
        {
          label: "European Union",
          value: "EU",
        },
      ],
      default: "US",
    },
    logo: {
      type: "string",
      label: "Logo (Base64)",
      description: "Your logo as a base64 PNG, JPEG or WebP image (a `data:` prefix is accepted), at most about 1 MB. Example: a PNG whose base64 starts `iVBORw0KGgoAAAANSUhEUg`. It is kept only while the check runs and is deleted the moment it finishes",
    },
  },
  async run({ $ }) {
    const response = await this.onomark.checkLogo({
      $,
      data: {
        name: this.name,
        country: this.country,
        logo: this.logo,
      },
    });
    if (response.data || !response.usage_id) {
      $.export("$summary", `Successfully completed the logo check for "${this.name}" — ${response.credits_charged} credits charged, balance ${response.balance_after}`);
      return response;
    }
    const usageId = response.usage_id;
    $.export("usage_id", usageId);
    const deadline = Date.now() + MAX_WAIT_MS;
    while (Date.now() < deadline) {
      await sleep(POLL_INTERVAL_MS);
      const {
        status,
        data,
      } = await this.onomark.recoverResultWithStatus({
        $,
        usageId,
      });
      if (status === 200) {
        $.export("$summary", `Successfully completed the logo check for "${this.name}" — ${data.credits_charged} credits charged, balance ${data.balance_after}`);
        return data;
      }
      if (status === 409 && data?.error === "in_progress") {
        continue;
      }
      if (status === 409 && data?.error === "not_deliverable") {
        throw new Error(`The logo check could not be completed, so it stored no result. The 200 credits were refunded in full automatically. usage_id: ${usageId}`);
      }
      if (status === 404) {
        throw new Error(`No call with usage_id ${usageId} exists in this account (usage_not_found).`);
      }
      if (status === 410) {
        throw new Error(`The stored result of usage_id ${usageId} is no longer available (${data?.error ?? "result_expired"}).`);
      }
      throw new Error(`Recovering the logo check result failed with HTTP ${status} (${data?.error ?? "unknown error"}). The result stays stored under usage_id ${usageId} for 7 days; fetch it with the Recover Result action.`);
    }
    throw new Error(`The logo check is still running after 15 minutes. Its result stays stored under usage_id ${usageId} for 7 days; fetch it with the Recover Result action.`);
  },
};
