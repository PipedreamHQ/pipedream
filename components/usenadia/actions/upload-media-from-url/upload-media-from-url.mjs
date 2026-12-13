import usenadia from "../../usenadia.app.mjs";

export default {
  key: "usenadia-upload-media-from-url",
  name: "Upload Media from URL",
  description: "Import an image or a video from a public URL into your UseNadia media library. The returned `id` and `path` are what **Create Post** takes in **Uploaded Media**. [See the documentation](https://usenadia.com/docs/public-api/media/overview#import-from-a-url)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    usenadia,
    url: {
      type: "string",
      label: "File URL",
      description: "Public HTTPS URL of the file. Its path must end in `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp` or `.mp4` (a query string after it is fine). Up to 500 MB.",
    },
    maxWaitSeconds: {
      type: "integer",
      label: "Max Wait (Seconds)",
      description: "An import that takes more than 25 seconds goes on in the background and is checked every 3 seconds, up to this long. If it is still running then, the step returns the import (`id`, `status`). Raise the workflow timeout for large videos.",
      default: 300,
      min: 0,
      optional: true,
    },
  },
  async run({ $ }) {
    const result = await this.usenadia.importMediaFromUrl({
      $,
      url: this.url,
      maxWaitSeconds: this.maxWaitSeconds ?? 300,
    });
    if (this.usenadia.isImport(result)) {
      $.export("$summary", `The import ${result.id} is still running`);
    } else {
      $.export("$summary", `Successfully uploaded media ${result.id}`);
    }
    return result;
  },
};
