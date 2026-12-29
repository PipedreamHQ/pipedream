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
      description: "The ID of the card. Required when Type is `card`. Not allowed when Type is `board`.",
    },
    query: {
      type: "string",
      label: "Query",
      description: "The query to search for",
    },
    checkItems: {
      type: "string",
      label: "Check Items",
      description: "Whether to display checklist items in the result. Select `all` or `none`. Only allowed when Type is `card`.",
      optional: true,
      options: [
        "all",
        "none",
      ],
    },
    checkItemFields: {
      type: "string[]",
      label: "CheckItem Fields",
      description: "Fields to include in the results. `all` or a list of: `name`, `nameData`, `pos`, `state`, `type`. Only allowed when Type is `card` and Check Items is not `none`.",
      options: [
        "all",
        "name",
        "nameData",
        "pos",
        "state",
        "type",
      ],
      optional: true,
    },
    fields: {
      type: "string[]",
      label: "Fields",
      description: "Fields to include in the results. `all` or a list of: `idBoard`, `idCard`, `name`, `pos`. Eg: `idBoard,idCard,name,pos`. Eg: `all`. Only allowed when Type is `card`.",
      options: [
        "all",
        "idBoard",
        "idCard",
        "name",
        "pos",
      ],
      optional: true,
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
    if (type === "board" && (cardId || checkItems || checkItemFields?.length || fields?.length)) {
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
