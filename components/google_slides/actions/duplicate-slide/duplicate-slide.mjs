import { ConfigurationError } from "@pipedream/platform";
import googleSlides from "../../google_slides.app.mjs";

export default {
  key: "google_slides-duplicate-slide",
  name: "Duplicate Slide",
  description: "Copy one slide within the same presentation, optionally placing the copy at a chosen position. Use it when the user asks to copy, duplicate or clone a slide, for example to reuse a slide as a template or repeat a divider. Not for copying a slide into a different presentation (Google only copies within one deck, and no action in this app moves a slide between decks, so say that to the user and offer to copy the whole deck with **Create Presentation** instead of rebuilding the slide by hand, which loses its formatting), for copying a shape or image inside a slide, or for building a new slide from a layout (use **Create Slide**). Without `Insertion Index` the copy lands right after the original; otherwise `Insertion Index` is the copy's final zero-based position, and a value above the slide count is rejected as out of range. Shapes, images and tables on the copy get new object IDs: read them with **Get Presentation** before editing the copy, because the old IDs still point at the original slide. If someone else edits the presentation while this runs, the call fails and changes nothing: check that the slide and position are still right, then retry. Returns `presentationId`, `newSlideObjectId` and the raw batchUpdate `replies`. Example: slideId=`g1a2b3c4d5`, insertionIndex=0 → a copy of that slide becomes the first slide, and its ID is returned as `newSlideObjectId`. [See the documentation](https://developers.google.com/workspace/slides/api/reference/rest/v1/presentations/request#DuplicateObjectRequest)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    googleSlides,
    presentationId: {
      propDefinition: [
        googleSlides,
        "staticPresentationId",
      ],
    },
    slideId: {
      propDefinition: [
        googleSlides,
        "staticSlideId",
      ],
      description: "The object ID of the slide to copy (e.g. `g1a2b3c4d5`). Use **Get Presentation** and read `slides[].objectId`.",
    },
    insertionIndex: {
      propDefinition: [
        googleSlides,
        "slideInsertionIndex",
      ],
      description: "The zero-based final position of the copy (e.g. `0` for the first slide, `2` for the third). Must be between 0 and the current number of slides. If omitted, the copy goes right after the original.",
    },
  },
  async run({ $ }) {
    const {
      googleSlides, slideId, insertionIndex,
    } = this;
    const presentationId = googleSlides.getPresentationId(this.presentationId);

    const {
      revisionId, slides = [],
    } = await googleSlides.getPresentation(presentationId, "revisionId,slides(objectId)");
    const position = slides.findIndex(({ objectId }) => objectId === slideId);
    if (position === -1) {
      throw new ConfigurationError(`No slide with ID "${slideId}" was found in presentation ${presentationId}. Use Get Presentation to list slides[].objectId.`);
    }
    googleSlides.validateInsertionIndex(insertionIndex, slides.length);

    const newSlideObjectId = googleSlides.newSlideObjectId();
    const requests = [
      {
        duplicateObject: {
          objectId: slideId,
          objectIds: {
            [slideId]: newSlideObjectId,
          },
        },
      },
    ];

    // The copy lands at position + 1. updateSlidesPosition reads its index
    // against the list before the move, so a later target shifts up by one.
    if (insertionIndex != null && insertionIndex !== position + 1) {
      requests.push({
        updateSlidesPosition: {
          slideObjectIds: [
            newSlideObjectId,
          ],
          insertionIndex: insertionIndex > position + 1
            ? insertionIndex + 1
            : insertionIndex,
        },
      });
    }

    const response = await googleSlides.batchUpdateAtRevision(presentationId, requests, revisionId);

    $.export("$summary", `Duplicated slide ${slideId} as ${newSlideObjectId}`);
    return {
      presentationId,
      newSlideObjectId,
      replies: response.data.replies,
    };
  },
};
