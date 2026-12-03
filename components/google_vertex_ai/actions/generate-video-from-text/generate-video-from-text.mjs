import common from "../common/generate-video.mjs";
import utils from "../../common/utils.mjs";

export default {
  ...common,
  key: "google_vertex_ai-generate-video-from-text",
  name: "Generate Video from Text",
  description: "Generate a video from a text prompt using a Google Vertex AI Veo model. Use to create a short clip (4, 6 or 8 seconds); the Model is optional and defaults to the newest standard Veo model, and **List Video Models** shows the IDs available. Generation can take several minutes and is billed by Google; it returns the finished operation, with each video's `storageUri` location, or (when no Storage URI is set) a `filePath` in `/tmp` holding the video, in `response.videos`. Example: prompt=\"A lighthouse at dusk, waves crashing\", durationSeconds=6, aspectRatio=\"9:16\" → operation result with 1 video. [See the documentation](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/veo-video-generation)",
  version: "1.0.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  async run({ $ }) {
    const {
      projectId,
      prompt,
      aspectRatio,
      durationSeconds,
      enhancePrompt,
      generateAudio,
      negativePrompt,
      personGeneration,
      resolution,
      sampleCount,
      storageUri,
    } = this;
    const model = this.model ?? await this.app.getLatestVideoModel({
      $,
    });

    const operationResponse = await this.app.generateVideosLongRunning({
      $,
      projectId,
      model,
      data: {
        instances: [
          {
            prompt,
          },
        ],
        parameters: {
          aspectRatio,
          durationSeconds,
          enhancePrompt: utils.enhancePromptParam(model, enhancePrompt),
          sampleCount,
          negativePrompt,
          personGeneration,
          generateAudio,
          resolution,
          storageUri,
        },
      },
    });

    if (!operationResponse.name) {
      throw new Error("Failed to start video generation operation");
    }

    // Poll the operation until completion
    const completedOperation = await this.pollOperation({
      $,
      projectId,
      model,
      operationName: operationResponse.name,
    });

    if (completedOperation.error) {
      throw new Error(`Video generation failed: ${JSON.stringify(completedOperation.error)}`);
    }

    if (!completedOperation.response) {
      throw new Error("No response received from completed operation");
    }

    const videoCount = completedOperation.response?.videos?.length || 0;

    $.export("$summary", `Successfully generated ${videoCount} video(s) with ${model}`);

    return this.saveVideosToTmp(completedOperation, operationResponse.name);
  },
};
