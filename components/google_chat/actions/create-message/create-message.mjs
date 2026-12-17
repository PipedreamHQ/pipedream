import app from "../../google_chat.app.mjs";
import {
  getFileStreamAndMetadata, ConfigurationError,
} from "@pipedream/platform";
import FormData from "form-data";

export default {
  key: "google_chat-create-message",
  name: "Create Message",
  description: "Posts a new message, with text, an attachment, or both, in a Google Chat space as the connected user. Use it when the user asks to send, post or share something in a space. It cannot reply inside an existing thread or edit a message that was already sent. Provide **Message Text**, **Attachment**, or both. Returns the created message, including its `name` (`spaces/AAAAabc123/messages/abc123.def456`). Example: spaceId=`AAAAabc123`, text=`Standup moved to 10am` → the new message. Use **List Spaces** to find the space ID. [See the documentation](https://developers.google.com/chat/api/reference/rest/v1/spaces.messages/create)",
  version: "0.0.5",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    app,
    spaceId: {
      propDefinition: [
        app,
        "spaceId",
      ],
    },
    text: {
      type: "string",
      label: "Message Text",
      description: "The text of the message to create",
      optional: true,
    },
    attachment: {
      type: "string",
      label: "Attachment",
      description: "Provide either a file URL or a path to a file in the /tmp directory (for example, /tmp/myFile.pdf).",
      format: "file-ref",
      optional: true,
    },
    syncDir: {
      type: "dir",
      accessMode: "read",
      sync: true,
      optional: true,
    },
  },
  methods: {
    async uploadAttachment($) {
      const form = new FormData();

      const {
        stream, metadata,
      } = await getFileStreamAndMetadata(this.attachment);

      form.append(
        "metadata",
        JSON.stringify({
          filename: metadata.name,
        }),
        {
          contentType: "application/json",
        },
      );

      form.append(
        "media",
        stream,
        {
          filename: metadata.name,
        },
      );

      return this.app.uploadFile({
        $,
        spaceId: this.spaceId,
        data: form,
        headers: form.getHeaders(),
      });
    },
  },
  async run({ $ }) {
    if (!this.text && !this.attachment) {
      throw new ConfigurationError("At least one of 'Message Text' or 'Attachment' should be added");
    }

    let attachment;
    if (this.attachment) {
      attachment = await this.uploadAttachment($);
    }

    const response = await this.app.createMessage({
      $,
      text: this.text,
      spaceId: this.spaceId,
      data: {
        text: this.text,
        attachment,
      },
    });

    $.export("$summary", `Successfully created message "${response.name}"`);
    return response;
  },
};
