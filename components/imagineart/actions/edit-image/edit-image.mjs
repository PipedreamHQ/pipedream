import { ConfigurationError } from "@pipedream/platform";
import app from "../../imagineart.app.mjs";

export default {
  key: "imagineart-edit-image",
  name: "Edit Image",
  description: "Start an image edit with ImagineArt 2.0 Edit: describe the change and what to keep, and pass the photo to edit plus optional reference images. Generation is asynchronous and spends credits: this returns a generation `id` with status `pending`, so poll **Get Generation Status** until it is `completed` and read the image URLs from `images`. [See the documentation](https://platform.imagine.art/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    app,
    prompt: {
      propDefinition: [
        app,
        "prompt",
      ],
      description: "The change to make and what to keep, up to 2,000 characters, e.g. `Change the sofa upholstery to deep green velvet. Keep the room, light and legs the same.`",
    },
    imageUrls: {
      type: "string[]",
      label: "Image URLs",
      description: "One to three images, each a public https URL or a path to a file in the `/tmp` directory, e.g. `[\"https://example.com/photo.png\", \"/tmp/reference.png\"]`. Local files are uploaded first. The first image is the photo to edit; the others are references, such as a product or a fabric swatch.",
    },
    syncDir: {
      type: "dir",
      accessMode: "read",
      sync: true,
      optional: true,
    },
    aspectRatio: {
      propDefinition: [
        app,
        "aspectRatio",
      ],
      description: "The shape of the edited image, e.g. `16:9`, or `auto` to match the input. Leave empty to use the model default.",
      options: [
        "auto",
        "1:1",
        "9:16",
        "16:9",
        "4:3",
        "3:4",
        "2:3",
        "3:2",
        "21:9",
        "4:5",
        "5:4",
      ],
    },
  },
  async run({ $ }) {
    if (!this.imageUrls?.length || this.imageUrls.length > 3) {
      throw new ConfigurationError("Pass between one and three image URLs.");
    }
    const imageUrls = [];
    for (const value of this.imageUrls) {
      imageUrls.push(await this.app.resolveMediaUrl({
        $,
        value,
      }));
    }
    const response = await this.app.generateImage({
      $,
      model: "imagineart-2.0-edit",
      input: {
        prompt: this.prompt,
        image_urls: imageUrls,
        aspect_ratio: this.aspectRatio,
      },
    });
    $.export("$summary", `Started image edit ${response.data.id} (${response.data.status})`);
    return response.data;
  },
};
