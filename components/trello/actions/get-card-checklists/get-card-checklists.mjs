import common from "../common/common.mjs";

export default {
  ...common,
  key: "trello-get-card-checklists",
  name: "Get Card Checklists",
  description: "Gets the checklists on a card, including checklist items. [See the documentation](https://developer.atlassian.com/cloud/trello/rest/api-group-cards/#api-cards-id-checklists-get).",
  version: "0.0.3",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    ...common.props,
    board: {
      propDefinition: [
        common.props.app,
        "board",
      ],
      optional: true,
    },
    cardId: {
      propDefinition: [
        common.props.app,
        "cards",
        (c) => ({
          board: c.board,
        }),
      ],
      type: "string",
      label: "Card",
      description: "The ID or short link of the card to get checklists for",
      optional: false,
    },
    checkItems: {
      propDefinition: [
        common.props.app,
        "checkItems",
      ],
      default: "all",
    },
    checkItemFields: {
      propDefinition: [
        common.props.app,
        "checkItemFields",
      ],
    },
    fields: {
      propDefinition: [
        common.props.app,
        "checklistFields",
      ],
    },
  },
  async run({ $ }) {
    const {
      cardId,
      checkItems,
      checkItemFields,
      fields,
      getCommaSeparatedString,
    } = this;

    const params = {
      checkItems,
    };

    const checkItemFieldsParam = getCommaSeparatedString(checkItemFields);
    if (checkItemFieldsParam) {
      params.checkItem_fields = checkItemFieldsParam;
    }

    const fieldsParam = getCommaSeparatedString(fields);
    if (fieldsParam) {
      params.fields = fieldsParam;
    }

    const res = await this.app.listCardChecklists({
      $,
      cardId,
      params,
    });

    $.export("$summary", `Successfully retrieved ${res.length} checklist(s) for card ${cardId}`);
    return res;
  },
};
