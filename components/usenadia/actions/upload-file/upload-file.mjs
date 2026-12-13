import { getFileStreamAndMetadata } from "@pipedream/platform";
import FormData from "form-data";
import usenadia from "../../usenadia.app.mjs";

export default {
  key: "usenadia-upload-file",
  name: "Upload File",
  description: "Upload an image or an MP4 video (from a URL or the `/tmp` directory) to your UseNadia media library. Up to 25 MB for an MP4 and 10 MB for an image: for a larger file hosted online, use **Upload Media from URL**. [See the documentation](https://usenadia.com/docs/public-api/media/overview#upload-a-file)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    usenadia,
    file: {
      type: "string",
      label: "File Path or URL",
      description: "The file to upload. Provide either a file URL or a path to a file in the `/tmp` directory (for example, `/tmp/reel.mp4`). JPEG, PNG, GIF, WebP, AVIF, BMP, TIFF, HEIC and MP4 are accepted; convert a MOV to MP4 first.",
      format: "file-ref",
    },
    syncDir: {
      type: "dir",
      accessMode: "read",
      sync: true,
      optional: true,
    },
  },
  async run({ $ }) {
    const {
      stream, metadata,
    } = await getFileStreamAndMetadata(this.file);
    const data = new FormData();
    data.append("file", stream, {
      contentType: metadata.contentType,
      knownLength: metadata.size,
      filename: metadata.name,
    });

    const media = await this.usenadia.uploadFile({
      $,
      data,
      headers: data.getHeaders(),
    });
    $.export("$summary", `Successfully uploaded media ${media.id}`);
    return media;
  },
};
