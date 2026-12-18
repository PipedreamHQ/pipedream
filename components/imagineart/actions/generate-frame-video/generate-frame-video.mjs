import app from "../../imagineart.app.mjs";

export default {
  key: "imagineart-generate-frame-video",
  name: "Generate Frame Video",
  description: "Start a Frame 1.0 video from one image and an audio clip, so the subject in the image speaks or moves with the audio. Generation is asynchronous and spends credits: this returns a generation `id` with status `pending`, so poll **Get Generation Status** until it is `completed` and read the video URLs from `videos`. [See the documentation](https://platform.imagine.art/docs)",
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
    imageUrl: {
      type: "string",
      label: "Image File or URL",
      description: "The image to animate: a public https URL, e.g. `https://example.com/portrait.png`, or a path to a file in the `/tmp` directory, e.g. `/tmp/portrait.png`. Local files are uploaded first.",
      format: "file-ref",
    },
    audioUrl: {
      type: "string",
      label: "Audio File or URL",
      description: "The audio clip, 1 to 60 seconds long: a public https URL, e.g. `https://example.com/voice.mp3`, or a path to a file in the `/tmp` directory, e.g. `/tmp/voice.mp3`. Local files are uploaded first.",
      format: "file-ref",
    },
    syncDir: {
      type: "dir",
      accessMode: "read",
      sync: true,
      optional: true,
    },
    resolution: {
      type: "string",
      label: "Resolution",
      description: "The output video resolution, e.g. `720p`.",
      options: [
        "480p",
        "720p",
      ],
      default: "720p",
    },
    prompt: {
      propDefinition: [
        app,
        "prompt",
      ],
      description: "Optional direction for the video, up to 500 characters, e.g. `Smile and nod while speaking`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.app.generateVideo({
      $,
      model: "imagineart-frame-1.0",
      input: {
        image_url: await this.app.resolveMediaUrl({
          $,
          value: this.imageUrl,
        }),
        audio_url: await this.app.resolveMediaUrl({
          $,
          value: this.audioUrl,
        }),
        resolution: this.resolution,
        prompt: this.prompt,
      },
    });
    $.export("$summary", `Started frame video generation ${response.data.id} (${response.data.status})`);
    return response.data;
  },
};
