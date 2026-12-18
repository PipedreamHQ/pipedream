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
    image: {
      type: "string",
      label: "Image File or URL",
      description: "The photo to edit: a public https URL, e.g. `https://example.com/photo.png`, or a path to a file in the `/tmp` directory, e.g. `/tmp/photo.png`. Local files are uploaded first.",
      format: "file-ref",
    },
    referenceImage1: {
      type: "string",
      label: "Reference Image 1 File or URL",
      description: "Optional reference image, such as a product or a fabric swatch: a public https URL, e.g. `https://example.com/reference.png`, or a path to a file in the `/tmp` directory, e.g. `/tmp/reference.png`. Local files are uploaded first.",
      format: "file-ref",
      optional: true,
    },
    referenceImage2: {
      type: "string",
      label: "Reference Image 2 File or URL",
      description: "Optional second reference image: a public https URL, e.g. `https://example.com/reference-2.png`, or a path to a file in the `/tmp` directory, e.g. `/tmp/reference-2.png`. Local files are uploaded first.",
      format: "file-ref",
      optional: true,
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
    const imageUrls = [];
    for (const value of [
      this.image,
      this.referenceImage1,
      this.referenceImage2,
    ].filter(Boolean)) {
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
