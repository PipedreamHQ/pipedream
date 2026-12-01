import app from "../../google_vertex_ai.app.mjs";

export default {
  props: {
    app,
    projectId: {
      type: "string",
      label: "Project ID",
      description: "Google Cloud project ID that runs the generation, e.g. `my-project-123456`. Find it in the project picker of the Google Cloud console.",
    },
    model: {
      propDefinition: [
        app,
        "model",
      ],
    },
    prompt: {
      type: "string",
      label: "Prompt",
      description: "The text prompt to guide video generation. Veo 3.1 supports audio cues such as dialogue in quotes, sound effects and ambient noise. e.g. `A golden retriever runs along a beach at sunset, waves crashing`.",
    },
    aspectRatio: {
      type: "string",
      label: "Aspect Ratio",
      description: "The aspect ratio of the generated video, e.g. `16:9`",
      options: [
        {
          label: "16:9 (Landscape)",
          value: "16:9",
        },
        {
          label: "9:16 (Portrait)",
          value: "9:16",
        },
      ],
      default: "16:9",
    },
    durationSeconds: {
      type: "integer",
      label: "Duration (seconds)",
      description: "The length of the video in seconds: 4, 6 or 8, e.g. `6`. Other values are rejected.",
      options: [
        4,
        6,
        8,
      ],
      default: 8,
    },
    enhancePrompt: {
      type: "boolean",
      label: "Enhance Prompt",
      description: "Use Gemini to enhance your prompt, e.g. `true`",
      default: true,
    },
    generateAudio: {
      type: "boolean",
      label: "Generate Audio",
      description: "Generate audio for the video, e.g. `true`",
      default: true,
    },
    negativePrompt: {
      type: "string",
      label: "Negative Prompt",
      description: "A text string that describes anything you want to discourage the model from generating, e.g. `blurry, low quality`",
      optional: true,
    },
    personGeneration: {
      type: "string",
      label: "Person Generation",
      description: "The safety setting that controls whether people or face generation is allowed, e.g. `allow_adult`",
      options: [
        {
          label: "Allow Adult",
          value: "allow_adult",
        },
        {
          label: "Don't Allow",
          value: "dont_allow",
        },
      ],
      default: "allow_adult",
      optional: true,
    },
    resolution: {
      type: "string",
      label: "Resolution",
      description: "The resolution of the generated video, e.g. `720p`. 1080p only works with 8 second videos.",
      options: [
        {
          label: "720p",
          value: "720p",
        },
        {
          label: "1080p",
          value: "1080p",
        },
      ],
      default: "720p",
      optional: true,
    },
    sampleCount: {
      type: "integer",
      label: "Sample Count",
      description: "The number of output videos requested, e.g. `1`",
      default: 1,
      min: 1,
      max: 4,
    },
    storageUri: {
      type: "string",
      label: "Storage URI",
      description: "A Cloud Storage bucket URI to store the output video, in the format `gs://BUCKET_NAME/SUBDIRECTORY`. If a Cloud Storage bucket isn't provided, base64-encoded video bytes are returned in the response.",
      optional: true,
    },
  },
  methods: {
    async pollOperation({
      $, projectId, model, operationName,
    }) {
      const pollInterval = 45000; // 45 seconds
      const maxAttempts = 6;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const response = await this.app.fetchOperation({
            $,
            projectId,
            model,
            data: {
              operationName,
            },
          });

          if (response.done) {
            return response;
          }

          console.log(`Video generation in progress... (attempt ${attempt}/${maxAttempts})`);

          if (attempt < maxAttempts) {
            await new Promise((resolve) => setTimeout(resolve, pollInterval));
          }
        } catch (error) {
          throw new Error(`Error polling operation: ${error.message}`);
        }
      }

      throw new Error(`Video generation not completed after ${maxAttempts} polling attempts`);
    },
    async streamToBase64(stream) {
      return new Promise((resolve, reject) => {
        const chunks = [];
        stream.on("data", (chunk) => chunks.push(chunk));
        stream.on("end", () => {
          const buffer = Buffer.concat(chunks);
          resolve(buffer.toString("base64"));
        });
        stream.on("error", reject);
      });
    },
  },
};
