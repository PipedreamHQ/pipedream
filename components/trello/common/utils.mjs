export function resolveTrelloResourceId(value) {
  if (value == null) {
    return value;
  }

  if (typeof value === "object") {
    const {
      id,
      value: nestedValue,
      boardId,
      cardId,
      listId,
    } = value;
    return resolveTrelloResourceId(id ?? nestedValue ?? boardId ?? cardId ?? listId);
  }

  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  const fromUrl = trimmed.match(/trello\.com\/[bc]\/([A-Za-z0-9]+)/i);
  if (fromUrl) {
    return fromUrl[1];
  }

  return trimmed;
}
