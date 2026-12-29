import { ConfigurationError } from "@pipedream/platform";
import app from "../../trello.app.mjs";

export default {
  key: "trello-search-checklists",
  name: "Search Checklists",
  description: "Find a checklist on a particular board or card by name. [See the documentation here](https://developer.atlassian.com/cloud/trello/rest/api-group-boards/#api-boards-id-checklists-get) and [here](https://developer.atlassian.com/cloud/trello/rest/api-group-cards/#api-cards-id-checklists-get).",
  version: "0.2.8",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    app,
    type: {
      type: "string",
      label: "Type",
      description: "Whether to search boards or cards for the checklist.",
      options: [
        "board",
        "card",
      ],
    },
    boardId: {
      propDefinition: [
        app,
        "board",
      ],
    },
    cardId: {
      propDefinition: [
        app,
        "cards",
        (c) => ({
          board: c.boardId,
        }),
      ],
      type: "string",
      label: "Card ID",
      description: "The ID of the card. Use **Get Cards On A Board** and pass the returned card's `id`. The card must belong to the board in `boardId`, which supplies the card options. Required when Type is `card`; not allowed when Type is `board`. Example: `60d5ecb5b4e5a2001f8e4c2a`.",
    },
    query: {
      type: "string",
      label: "Query",
      description: "The query to search for",
    },
    checkItems: {
      propDefinition: [
        app,
        "checkItems",
      ],
      description: "Whether to include checklist items in a card search: `all` or `none`. A board search accepts only `none`, which has no effect. Example: `all`.",
    },
    checkItemFields: {
      propDefinition: [
        app,
        "checkItemFields",
      ],
      label: "CheckItem Fields",
      description: "Fields to include on each checklist item: `all`, or a list of `name`, `nameData`, `pos`, `state`, `type`. Only allowed when Type is `card` and Check Items is not `none`. Example: `[\"name\", \"state\"]`.",
    },
    fields: {
      propDefinition: [
        app,
        "checklistFields",
      ],
      label: "Fields",
      description: "Fields to include on each checklist: `all`, or a list of `idBoard`, `idCard`, `name`, `pos`. Only allowed when Type is `card`. Example: `[\"name\", \"idCard\"]`.",
    },
  },
  async run({ $ }) {
    const {
      app,
      type,
      boardId,
      cardId,
      query,
      checkItems,
      checkItemFields,
      fields,
    } = this;

    if (type === "card" && !cardId) {
      throw new ConfigurationError("Card ID is required when Type is `card`.");
    }
    if (type === "board" && (cardId || (checkItems && checkItems !== "none") || checkItemFields?.length || fields?.length)) {
      throw new ConfigurationError("Card ID, Check Items, CheckItem Fields and Fields are only allowed when Type is `card`.");
    }
    if (checkItems === "none" && checkItemFields?.length) {
      throw new ConfigurationError("CheckItem Fields cannot be used when Check Items is `none`.");
    }

    let checklists = null;
    let matches = [];

    if (type === "board") {
      checklists = await app.listBoardChecklists({
        $,
        boardId,
      });

    } else if (type === "card") {
      checklists = await app.listCardChecklists({
        $,
        cardId,
        params: {
          checkItems,
          checkItem_fields: checkItemFields?.length && checkItemFields.join(),
          fields: fields?.length && fields.join(),
        },
      });
    }

    if (checklists) {
      checklists.forEach((checklist) => {
        if (checklist.name?.toLowerCase().includes(query.toLowerCase()))
          matches.push(checklist);
      });
    }

    if (matches?.length) {
      $.export("$summary", `Found ${matches.length} matching checklist${matches.length === 1
        ? ""
        : "s"}`);
    }
    return matches;
  },
};
