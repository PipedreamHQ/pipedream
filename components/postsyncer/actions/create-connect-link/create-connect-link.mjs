import postsyncer from "../../postsyncer.app.mjs";
import { SOCIAL_PROVIDERS } from "../../common/constants.mjs";

export default {
  key: "postsyncer-create-connect-link",
  name: "Create Account Connect Link",
  description: "Creates a link where a client connects their social account without a PostSyncer login. [See the documentation](https://postsyncer.com/docs/api-reference/accounts/connect-link).",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    postsyncer,
    workspaceId: {
      propDefinition: [
        postsyncer,
        "workspaceId",
      ],
    },
    provider: {
      type: "string",
      label: "Social Network",
      description: "The social network the client will connect (e.g. `instagram` or `linkedin`).",
      options: SOCIAL_PROVIDERS.filter(({ value }) => value !== "snapchat"),
    },
    mastodonInstance: {
      type: "string",
      label: "Mastodon Server",
      description: "Required for Mastodon (e.g. `mastodon.social`).",
      optional: true,
    },
    headless: {
      type: "boolean",
      label: "Headless OAuth Redirect",
      description: "When `true` with a supported OAuth provider (e.g. `instagram`, `linkedin`), skips the hosted landing page and redirects straight to the social network OAuth consent screen (e.g. `true`).",
      optional: true,
      default: false,
    },
    redirectUrl: {
      type: "string",
      label: "Redirect URL",
      description: "Optional HTTPS URL where your user is sent back after connecting or cancelling (e.g. `https://app.example.com/oauth/callback`).",
      optional: true,
    },
    callbackState: {
      type: "string",
      label: "Callback State",
      description: "Opaque correlation token echoed back in the redirect query (`?state=...`) and `account.connected` webhook payload (e.g. `client_42_ig`).",
      optional: true,
    },
  },
  async run({ $ }) {
    const data = {
      workspace_id: Number(this.workspaceId),
      provider: this.provider,
    };
    if (this.mastodonInstance && this.mastodonInstance.trim() !== "") {
      data.mastodon_instance = this.mastodonInstance.trim();
    }
    if (this.headless) {
      data.headless = true;
    }
    if (this.redirectUrl && this.redirectUrl.trim() !== "") {
      data.redirect_url = this.redirectUrl.trim();
    }
    if (this.callbackState && this.callbackState.trim() !== "") {
      data.callback_state = this.callbackState.trim();
    }

    const response = await this.postsyncer.createConnectLink({
      $,
      data,
    });
    $.export("$summary", `Created ${this.provider} connect link #${response.id}`);
    return response;
  },
};
