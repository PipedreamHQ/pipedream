import postsyncer from "../../postsyncer.app.mjs";

export default {
  key: "postsyncer-import-media-from-url",
  name: "Import Media From URL",
  description: "Imports images, videos, or documents from public URLs, Google Drive, Dropbox, Unsplash, or public social posts into the PostSyncer media library. [See the documentation](https://postsyncer.com/docs/api-reference/media/upload-url).",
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
    urls: {
      type: "string[]",
      label: "Media URLs",
      description: "Public HTTPS file URLs, Google Drive/Dropbox share links, Unsplash links, or public social post links (e.g. `[\"https://example.com/latte-art.jpg\"]`).",
    },
    folderId: {
      type: "integer",
      label: "Folder ID",
      description: "Optional media library folder ID (e.g. `7`).",
      optional: true,
    },
  },
  async run({ $ }) {
    const data = {
      workspace_id: Number(this.workspaceId),
      urls: (this.urls || []).map((u) => String(u ?? "").trim()).filter(Boolean),
    };
    if (this.folderId) {
      data.folder_id = Number(this.folderId);
    }

    const response = await this.postsyncer.importMediaFromUrl({
      $,
      data,
    });
    const count = response?.count_stored ?? response?.media?.length ?? 0;
    $.export("$summary", `Imported ${count} media file${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
