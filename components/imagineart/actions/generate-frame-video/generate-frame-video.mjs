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
      label: "Image URL",
      description: "A public https URL of the image to animate, e.g. `https://example.com/portrait.png`.",
    },
    audioUrl: {
      type: "string",
      label: "Audio URL",
      description: "A public https URL of the audio clip, 1 to 60 seconds long, e.g. `https://example.com/voice.mp3`.",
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
        image_url: this.imageUrl,
        audio_url: this.audioUrl,
        resolution: this.resolution,
        prompt: this.prompt,
      },
    });
    $.export("$summary", `Started frame video generation ${response.data.id} (${response.data.status})`);
    return response.data;
  },
};
