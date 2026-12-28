import { ConfigurationError } from "@pipedream/platform";
import googleDocs from "../../google_docs.app.mjs";
import {
  BASELINE_OFFSETS, FONT_WEIGHT_MAX, FONT_WEIGHT_MIN, FONT_WEIGHT_STEP, POINTS,
} from "../../common/constants.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "google_docs-format-text",
  name: "Format Text",
  description: "Apply character formatting (bold, italic, underline, strikethrough, small caps, superscript/subscript, font, size, text color, highlight, link) to text in a Google Doc, including adding a highlight or removing one with **Remove Highlight**. For headings, alignment or line spacing use **Format Paragraph**; for a table cell's background use **Format Table Cell**. Locate the text with **Find Text** (only the first match unless **Occurrence** is `all`; errors if the text is not found), or pass an explicit **Start Index** and **End Index**. Use **Find Document** to resolve a document's name to its ID. Returns the document ID, the ranges styled and the fields updated (plus suggestion IDs with **Suggest Changes**), not the document text. Example: Find Text `Q3 revenue` with Remove Highlight `true` clears the highlight on the first match (`rangesUpdated: 1`). [See the documentation](https://developers.google.com/workspace/docs/api/reference/rest/v1/documents/request#UpdateTextStyleRequest)",
  version: "0.2.0",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    googleDocs,
    documentId: {
      propDefinition: [
        googleDocs,
        "documentId",
      ],
    },
    find: {
      propDefinition: [
        googleDocs,
        "findText",
      ],
    },
    occurrence: {
      propDefinition: [
        googleDocs,
        "occurrence",
      ],
    },
    matchCase: {
      propDefinition: [
        googleDocs,
        "matchCase",
      ],
    },
    startIndex: {
      propDefinition: [
        googleDocs,
        "startIndex",
      ],
    },
    endIndex: {
      propDefinition: [
        googleDocs,
        "endIndex",
      ],
    },
    tabId: {
      propDefinition: [
        googleDocs,
        "styleTabId",
      ],
    },
    bold: {
      type: "boolean",
      label: "Bold",
      description: "Set `true` to bold the text, `false` to remove bold. Leave unset to keep it unchanged.",
      optional: true,
    },
    italic: {
      type: "boolean",
      label: "Italic",
      description: "Set `true` to italicize the text, `false` to remove italics. Leave unset to keep it unchanged.",
      optional: true,
    },
    underline: {
      type: "boolean",
      label: "Underline",
      description: "Set `true` to underline the text, `false` to remove the underline. Leave unset to keep it unchanged.",
      optional: true,
    },
    strikethrough: {
      type: "boolean",
      label: "Strikethrough",
      description: "Set `true` to strike through the text, `false` to remove it. Leave unset to keep it unchanged.",
      optional: true,
    },
    smallCaps: {
      type: "boolean",
      label: "Small Caps",
      description: "Set `true` to render the text in small capitals, `false` to return it to normal casing. Leave unset to keep it unchanged.",
      optional: true,
    },
    baselineOffset: {
      type: "string",
      label: "Baseline Offset",
      description: "Vertical offset from the normal baseline. `SUPERSCRIPT` and `SUBSCRIPT` are also rendered in a smaller font, computed from the current size.",
      options: BASELINE_OFFSETS,
      optional: true,
    },
    fontSize: {
      type: "integer",
      label: "Font Size",
      description: "Font size in points (1-400).",
      min: 1,
      max: 400,
      optional: true,
    },
    fontFamily: {
      type: "string",
      label: "Font Family",
      description: "Font family name as it appears in the Google Docs font menu, e.g. `Roboto` or `Times New Roman`. The API resets the range's weight to `400` whenever the family changes, so set **Font Weight** (or **Bold**) as well to keep heavy text heavy.",
      optional: true,
    },
    fontWeight: {
      type: "integer",
      label: "Font Weight",
      description: "Rendered weight of the font, a multiple of 100 from 100 to 900 (`400` is normal, `700` is bold). Only valid alongside **Font Family**, and worth setting whenever you change the font of text that should stay heavy.",
      min: 100,
      max: 900,
      optional: true,
    },
    foregroundColor: {
      type: "string",
      label: "Text Color",
      description: "Text color as a hex code, e.g. `#FF0000`.",
      optional: true,
    },
    backgroundColor: {
      type: "string",
      label: "Highlight Color",
      description: "Highlight (background) color as a hex code, e.g. `#FFFF00`. To clear an existing highlight use **Remove Highlight** instead. Cannot be combined with **Remove Highlight**.",
      optional: true,
    },
    removeHighlight: {
      type: "boolean",
      label: "Remove Highlight",
      description: "Set to `true` to clear an existing highlight (background color) from the matched text by making its background transparent, including one inherited from the paragraph style. Use this instead of leaving **Highlight Color** empty (which is ignored) or setting `#FFFFFF` (which paints a white highlight rather than clearing it). Cannot be combined with **Highlight Color**. Example: `true`.",
      optional: true,
    },
    link: {
      type: "string",
      label: "Link URL",
      description: "Turn the text into a hyperlink pointing at this URL.",
      optional: true,
    },
    suggestMode: {
      propDefinition: [
        googleDocs,
        "suggestMode",
      ],
    },
  },
  async run({ $ }) {
    const {
      googleDocs,
      documentId,
      suggestMode,
      find,
      occurrence,
      matchCase,
      startIndex,
      endIndex,
      tabId,
      bold,
      italic,
      underline,
      strikethrough,
      smallCaps,
      baselineOffset,
      fontSize,
      fontFamily,
      fontWeight,
      foregroundColor,
      backgroundColor,
      removeHighlight,
      link,
    } = this;

    // The API applies exactly the fields named in the mask, so the style object
    // and the mask are built together from whatever the caller actually set.
    const builder = utils.styleBuilder();

    builder.set("bold", bold);
    builder.set("italic", italic);
    builder.set("underline", underline);
    builder.set("strikethrough", strikethrough);
    builder.set("smallCaps", smallCaps);
    builder.set("baselineOffset", baselineOffset);

    if (fontSize != null) {
      builder.set("fontSize", {
        magnitude: fontSize,
        unit: POINTS,
      });
    }
    if (fontWeight != null && !fontFamily) {
      throw new ConfigurationError("Font Weight only applies alongside Font Family. Set Font Family too, or use Bold to embolden the text in its current font.");
    }
    if (fontWeight != null && (fontWeight % FONT_WEIGHT_STEP
      || fontWeight < FONT_WEIGHT_MIN || fontWeight > FONT_WEIGHT_MAX)) {
      throw new ConfigurationError(`Font Weight must be a multiple of ${FONT_WEIGHT_STEP} between ${FONT_WEIGHT_MIN} and ${FONT_WEIGHT_MAX}, got ${fontWeight}.`);
    }
    if (fontFamily) {
      // The API applies weightedFontFamily before bold and substitutes weight
      // 400 when it is omitted, so hardcoding a weight here would silently
      // unbold any text whose font was changed. Send only what was asked for.
      builder.set("weightedFontFamily", {
        fontFamily,
        ...(fontWeight != null && {
          weight: fontWeight,
        }),
      });
    }
    if (link) {
      builder.set("link", {
        url: link,
      });
    }

    [
      [
        "foregroundColor",
        foregroundColor,
        "Text Color",
      ],
      [
        "backgroundColor",
        backgroundColor,
        "Highlight Color",
      ],
    ].forEach(([
      name,
      value,
      label,
    ]) => {
      if (!value) {
        return;
      }
      const color = utils.hexToOptionalColor(value);
      if (!color) {
        throw new ConfigurationError(`${label} "${value}" is not a valid hex color. Use a 6-digit hex code such as \`#FF0000\`.`);
      }
      builder.set(name, color);
    });

    if (removeHighlight && backgroundColor) {
      throw new ConfigurationError("Remove Highlight and Highlight Color cannot be used together. Set only one of them.");
    }
    if (removeHighlight) {
      // An empty OptionalColor is transparent. Resetting the field instead would let a
      // highlight from the paragraph's named style show through again.
      builder.set("backgroundColor", {});
    }

    if (builder.isEmpty) {
      throw new ConfigurationError("Provide at least one formatting option (for example Bold, Font Size, or Text Color).");
    }

    const ranges = await googleDocs.resolveStyleRanges(documentId, {
      find,
      matchCase,
      occurrence,
      startIndex,
      endIndex,
      tabId,
    });

    const response = await googleDocs.batchUpdate(documentId, ranges.map((range) => ({
      updateTextStyle: {
        range,
        textStyle: builder.style,
        fields: builder.mask,
      },
    })), googleDocs.writeControl(suggestMode));

    $.export("$summary", `Formatted ${ranges.length} range${ranges.length === 1
      ? ""
      : "s"} in document ${documentId}${suggestMode
      ? " as a suggestion"
      : ""}`);

    return googleDocs.withSuggestionIds({
      documentId,
      rangesUpdated: ranges.length,
      ranges,
      fieldsUpdated: builder.fields,
    }, suggestMode, response);
  },
};
