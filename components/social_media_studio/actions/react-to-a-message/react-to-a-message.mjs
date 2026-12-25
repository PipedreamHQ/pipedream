import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-react-to-a-message",
  name: "React to a Message",
  description: "Adds or removes a reaction on a message. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    threadId: {
      propDefinition: [
        socialMediaStudio,
        "threadId",
      ],
      description: "Conversation id (id from \"Find Conversations\" or \"Find Messages by Text\")",
    },
    messageId: {
      type: "string",
      label: "Message ID",
      description: "Message id (id of a message from \"Find Conversation Messages\")",
    },
    emoji: {
      type: "string",
      label: "Emoji",
      description: "The emoji, such as 👍 or ❤️ (Instagram DMs take ❤️ only).",
    },
    remove: {
      type: "boolean",
      label: "Remove",
      description: "true removes the reaction (default false: add it).",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "react_to_message",
      args: {
        threadId: this.threadId,
        messageId: this.messageId,
        emoji: this.emoji,
        remove: this.remove,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"React to a Message\"", response));
    return response;
  },
};
