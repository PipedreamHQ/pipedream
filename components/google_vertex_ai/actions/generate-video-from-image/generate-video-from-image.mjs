import { getFileStreamAndMetadata } from "@pipedream/platform";
import common from "../common/generate-video.mjs";
import utils from "../../common/utils.mjs";

export default {
  ...common,
  key: "google_vertex_ai-generate-video-from-image",
  name: "Generate Video from Image",
  description: "Generate a video from an image with an optional text prompt using a Google Vertex AI Veo model. Use to create a short clip (4, 6 or 8 seconds); the Model is optional and defaults to the newest standard Veo model, and **List Video Models** shows the IDs available. Generation can take several minutes and is billed by Google; it returns the finished operation, with each video's `storageUri` location, or (when no Storage URI is set) a `filePath` in `/tmp` holding the video, in `response.videos`. Example: prompt=\"A lighthouse at dusk, waves crashing\", durationSeconds=6, aspectRatio=\"9:16\" → operation result with 1 video. [See the documentation](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/veo-video-generation)",
  version: "1.0.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    ...common.props,
    image: {
      type: "string",
      label: "Image Path Or URL",
      description: "Provide either a file URL or a path to a file in the `/tmp` directory (for example, `/tmp/image.jpg`). Supported formats: JPEG, PNG. For best quality, use 720p or higher (1280 x 720 pixels) with 16:9 or 9:16 aspect ratio.",
    },
  },
  async run({ $ }) {
    const {
      projectId,
      image,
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

    const {
      stream, metadata,
    } = await getFileStreamAndMetadata(image);
    const imageBase64 = await this.streamToBase64(stream);

    const operationResponse = await this.app.generateVideosLongRunning({
      $,
      projectId,
      model,
      data: {
        instances: [
          {
            prompt,
            image: {
              bytesBase64Encoded: imageBase64,
              mimeType: metadata.contentType,
            },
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

    $.export("$summary", `Successfully generated ${videoCount} video(s) from image with ${model}`);

    return this.saveVideosToTmp(completedOperation, operationResponse.name);
  },
};
