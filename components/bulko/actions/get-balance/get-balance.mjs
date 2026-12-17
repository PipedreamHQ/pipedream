import bulko from "../../bulko.app.mjs";

export default {
  key: "bulko-get-balance",
  name: "Get Balance",
  description: "Get your email, verification and AI credit balances. [See the documentation](https://bulko.io/api/v1/openapi.yaml)",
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
  },
  async run({ $ }) {
    const { balance } = await this.bulko.getBalance({
      $,
    });
    $.export("$summary", `Successfully retrieved balance: ${balance.email_credits} email credits`);
    return {
      email_credits: balance.email_credits,
      verify_credits: balance.verify_credits ?? 0,
      ai_credits: balance.ai_credits,
      unlimited: balance.unlimited,
      total_emails_sent: balance.total_emails_sent,
    };
  },
};
