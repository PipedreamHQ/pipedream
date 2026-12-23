import apify from "../../apify.app.mjs";
import { ConfigurationError } from "@pipedream/platform";
import {
  MICROLAB_ACTORS, runSync, toList,
} from "../../common/microlab.mjs";

export default {
  key: "apify-microlab-validate-emails",
  name: "Validate Emails (MX, Disposable, Typos)",
  description: "Checks email addresses before they reach your CRM or mailing list: syntax, MX records, disposable domains, role accounts, typo suggestions (e.g. `gmial.com` → `gmail.com`) and a final verdict. Runs the [Email Validator actor](https://apify.com/dealerstealer/email-validator-mx-check) on Apify, about $0.0002 per email. [See the documentation](https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    apify,
    emails: {
      type: "string[]",
      label: "Emails",
      description: "Email addresses to check, e.g. `ann@gmial.com`. Up to 1,000 per run.",
    },
  },
  async run({ $ }) {
    const emails = toList(this.emails);
    if (!emails.length) {
      throw new ConfigurationError("Add at least one email address.");
    }
    const items = await runSync($, this.apify, MICROLAB_ACTORS.validateEmails, {
      emails,
      dedupe: true,
    });
    $.export("$summary", `Checked ${items.length} email${items.length === 1
      ? ""
      : "s"}`);
    return items;
  },
};
