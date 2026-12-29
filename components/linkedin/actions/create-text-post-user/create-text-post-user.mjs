import linkedin from "../../linkedin.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "linkedin-create-text-post-user",
  name: "Create a Simple Post (User)",
  description: "Create post on LinkedIn using text, URL or article. [See the documentation](https://learn.microsoft.com/en-us/linkedin/marketing/integrations/community-management/shares/posts-api?view=li-lms-2022-11&tabs=http#create-organic-posts) for more information",
  version: "0.1.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    linkedin,
    visibility: {
      propDefinition: [
        linkedin,
        "visibility",
      ],
    },
    text: {
      propDefinition: [
        linkedin,
        "text",
      ],
    },
    article: {
      type: "string",
      label: "Article URL",
      description: "The URL of an article to share",
      optional: true,
    },
  },
  async run({ $ }) {
    const {
      linkedin,
      visibility,
      text,
      article,
    } = this;

    const profile = await linkedin.getCurrentMemberProfile({
      $,
    });

    const response = await linkedin.createPost({
      returnFullResponse: true,
      $,
      data: {
        author: `urn:li:person:${profile?.id}`,
        lifecycleState: "PUBLISHED",
        distribution: {
          feedDistribution: "MAIN_FEED",
        },
        commentary: utils.escapeText(text),
        visibility,
        ...(article
          ? {
            content: {
              article: {
                source: article,
                title: article,
              },
            },
          }
          : {}
        ),
      },
    });
    // LinkedIn returns the new post's URN in the `x-restli-id` response header, not in the body
    const postId = response?.headers?.["x-restli-id"];
    $.export("$summary", postId
      ? `Successfully created a new Post as User with ID ${postId}`
      : "Successfully created a new Post as User");
    return {
      success: true,
      id: postId,
    };
  },
};
