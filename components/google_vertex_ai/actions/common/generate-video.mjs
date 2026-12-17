import fs from "fs";
import app from "../../google_vertex_ai.app.mjs";

export default {
  props: {
    app,
    projectId: {
      propDefinition: [
        app,
        "projectId",
      ],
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
      description: "The text prompt to guide video generation. You can include audio cues such as dialogue in quotes, sound effects and ambient noise. E.g. `A paper boat drifting down a rainy street, soft rain sounds`.",
    },
    aspectRatio: {
      type: "string",
      label: "Aspect Ratio",
      description: "The aspect ratio of the generated video, e.g. `9:16` for portrait.",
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
      description: "The length of the video in seconds: 4, 6 or 8, e.g. `6`.",
      default: 8,
      options: [
        4,
        6,
        8,
      ],
    },
    enhancePrompt: {
      type: "boolean",
      label: "Enhance Prompt",
      description: "Use Gemini to enhance your prompt, e.g. `true`. Veo 3 and newer models always enhance the prompt, so `false` is ignored for them.",
      default: true,
    },
    generateAudio: {
      type: "boolean",
      label: "Generate Audio",
      description: "Generate audio for the video, e.g. `false` for a silent video.",
      default: true,
    },
    negativePrompt: {
      type: "string",
      label: "Negative Prompt",
      description: "A text string that describes anything you want to discourage the model from generating, e.g. `blurry, text overlay`.",
      optional: true,
    },
    personGeneration: {
      type: "string",
      label: "Person Generation",
      description: "The safety setting that controls whether people or face generation is allowed, e.g. `dont_allow`.",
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
      description: "The resolution of the generated video, e.g. `1080p`.",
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
      description: "The number of output videos requested (1-4), e.g. `1`.",
      default: 1,
      min: 1,
      max: 4,
    },
    storageUri: {
      type: "string",
      label: "Storage URI",
      description: "A Cloud Storage bucket URI to store the output video, in the format `gs://BUCKET_NAME/SUBDIRECTORY`. If a Cloud Storage bucket isn't provided, the video bytes are saved to a file in `/tmp` and its path is returned as `filePath` in the response (the bytes themselves are not returned, as they are too large).",
      optional: true,
    },
  },
  methods: {
    async pollOperation({
      $, projectId, model, operationName,
    }) {
      const pollInterval = 8000; // 8 seconds: short polls so a finished video returns inside the MCP 90s tool timeout
      const maxAttempts = 34; // ~4.5 minutes in total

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
    saveVideosToTmp(operation, operationName) {
      const videos = operation.response?.videos;
      if (!videos?.length) {
        return operation;
      }
      const stashDir = process.env.STASH_DIR || "/tmp";
      const prefix = operationName.split("/").pop();
      const saved = videos.map(({
        bytesBase64Encoded, ...video
      }, index) => {
        if (!bytesBase64Encoded) {
          return video;
        }
        const filePath = `${stashDir}/${prefix}-${index + 1}.mp4`;
        fs.writeFileSync(filePath, Buffer.from(bytesBase64Encoded, "base64"));
        return {
          ...video,
          filePath,
        };
      });
      return {
        ...operation,
        response: {
          ...operation.response,
          videos: saved,
        },
      };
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
