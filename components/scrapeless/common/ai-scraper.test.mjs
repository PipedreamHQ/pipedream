import assert from "node:assert/strict";
import test from "node:test";
import { ConfigurationError } from "@pipedream/platform";
import action from "../actions/run-ai-scraper/run-ai-scraper.mjs";
import { pollAiScraperResult } from "./ai-scraper-wait.mjs";

const input = {
  actor: "scraper.chatgpt",
  prompt: "What is solar energy?",
  country: "US",
};
const task = {
  task_id: "task-123",
};

function step() {
  const values = new Map();
  return {
    values,
    $: {
      export: (key, value) => values.set(key, value),
    },
  };
}

test("timeout and resume use one billable creation and the same ID", async () => {
  const first = step();
  const pending = {
    status: "running",
  };
  const answer = {
    status: "success",
    task_result: {
      result_text: "Energy from sunlight.",
    },
  };
  let creations = 0;
  let queries = 0;
  const scrapeless = {
    createAiScraperTask({ data }) {
      creations++;
      assert.equal(data.actor, input.actor);
      assert.equal(data.input.prompt, input.prompt);
      return task;
    },
    getAiScraperResult({ taskId }) {
      assert.equal(first.values.get("task_id"), task.task_id);
      assert.equal(taskId, task.task_id);
      queries++;
      return queries === 1
        ? pending
        : answer;
    },
  };
  const timeout = await action.run.call({
    ...input,
    scrapeless,
    maxWaitSeconds: 1,
  }, first);
  assert.deepEqual(timeout, {
    ...task,
    status: "timeout",
    last_response: pending,
  });
  const result = await action.run.call({
    taskId: timeout.task_id,
    scrapeless,
  }, step());
  assert.deepEqual(result, {
    ...task,
    ...answer,
  });
  assert.equal(result.task_result.result_text, "Energy from sunlight.");
  assert.equal(creations, 1);
  assert.equal(queries, 2);
});

test("invalid recovery IDs never fall back to creation", async () => {
  await assert.rejects(action.run.call({
    ...input,
    taskId: " ",
    scrapeless: {
      createAiScraperTask: () => assert.fail("Unexpected creation"),
    },
  }, step()), ConfigurationError);
});

test("a creation error exports a recovery ID without retrying or polling", async () => {
  const context = step();
  const error = new Error("Creation interrupted");
  error.response = {
    data: task,
  };
  let attempts = 0;
  await assert.rejects(action.run.call({
    ...input,
    scrapeless: {
      createAiScraperTask() {
        attempts++;
        throw error;
      },
      getAiScraperResult: () => assert.fail("Unexpected query"),
    },
  }, context), (caught) => caught === error && caught.task_id === task.task_id);
  assert.equal(context.values.get("task_id"), task.task_id);
  assert.equal(attempts, 1);
});

test("rate limits respect Retry-After and preserve terminal failures", async () => {
  let elapsed = 0;
  const result = await pollAiScraperResult({
    taskId: task.task_id,
    maxWaitSeconds: 10,
    now: () => elapsed,
    wait: (ms) => {
      assert.equal(ms, 7000);
      elapsed += ms;
    },
    getResult({ timeout }) {
      if (elapsed === 0) {
        const error = new Error("Rate limited");
        error.response = {
          status: 429,
          headers: {
            "retry-after": "7",
          },
        };
        throw error;
      }
      assert.equal(timeout, 3000);
      return {
        status: "failed",
        error: "Provider failure",
      };
    },
  });
  assert.equal(result.status, "failed");
  assert.equal(result.error, "Provider failure");
  assert.equal(result.task_id, task.task_id);
});

test("a mismatched result cannot replace the original task ID", async () => {
  await assert.rejects(action.run.call({
    taskId: task.task_id,
    scrapeless: {
      getAiScraperResult: () => ({
        status: "success",
        task_id: "another-task",
        task_result: {},
      }),
    },
  }, step()), (error) => /different task ID/.test(error.message) && error.task_id === task.task_id);
});
