import assert from "node:assert/strict";
import test from "node:test";
import { resolveTrelloResourceId } from "./utils.mjs";

test("resolveTrelloResourceId keeps 24-char ids", () => {
  const boardId = "5f8d9c8e7b6a5c4d3e2f1a0b";
  assert.equal(resolveTrelloResourceId(boardId), boardId);
});

test("resolveTrelloResourceId trims whitespace", () => {
  assert.equal(resolveTrelloResourceId("  dho6bOdR  "), "dho6bOdR");
});

test("resolveTrelloResourceId extracts short links from board urls", () => {
  assert.equal(
    resolveTrelloResourceId("https://trello.com/b/RoxOjLDb/new-board"),
    "RoxOjLDb",
  );
});

test("resolveTrelloResourceId extracts short links from card urls", () => {
  assert.equal(
    resolveTrelloResourceId("https://trello.com/c/fo2GH2y2/54-new-card"),
    "fo2GH2y2",
  );
});

test("resolveTrelloResourceId unwraps mcp-style objects", () => {
  assert.equal(
    resolveTrelloResourceId({
      value: "https://trello.com/c/QVLahShU",
    }),
    "QVLahShU",
  );
});

test("resolveTrelloResourceId unwraps boardId aliases", () => {
  assert.equal(
    resolveTrelloResourceId({
      boardId: "dho6bOdR",
    }),
    "dho6bOdR",
  );
});
