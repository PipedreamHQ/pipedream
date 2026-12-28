import assert from "node:assert/strict";
import test from "node:test";
import deepkeep from "../deepkeep.app.mjs";
import preModelCheck from "../actions/pre-model-check/pre-model-check.mjs";
import postModelCheck from "../actions/post-model-check/post-model-check.mjs";
import moderateText from "../actions/moderate-text/moderate-text.mjs";

const cases = [
  {
    action: preModelCheck,
    phase: "pre",
  },
  {
    action: postModelCheck,
    phase: "post",
  },
  {
    action: moderateText,
    phase: "pre",
  },
  {
    action: moderateText,
    phase: "post",
  },
];

function runtime(phase, result, stopOnBlock) {
  const client = {
    ...deepkeep.methods,
    async moderatePreModel(request) {
      assert.equal(phase, "pre");
      assert.equal(request.input, "original secret");
      return result;
    },
    async moderatePostModel(request) {
      assert.equal(phase, "post");
      assert.equal(request.output, "original secret");
      return result;
    },
  };
  return {
    deepkeep: client,
    phase,
    model: "synthetic-firewall",
    input: "original secret",
    output: "original secret",
    text: "original secret",
    stopOnBlock,
  };
}

test("workflow stopping remains enabled by default", () => {
  assert.equal(deepkeep.propDefinitions.stopOnBlock.default, true);
});

for (const {
  action, phase,
} of cases) {
  for (const policy of [
    "redact",
    "modify",
  ]) {
    for (const stopOnBlock of [
      true,
      false,
    ]) {
      test(`${action.key}/${phase}/${policy} enforces stopOnBlock=${stopOnBlock}`, async () => {
        const result = {
          verbosity: [
            {
              details: {
                guardrail_action: policy,
              },
            },
          ],
          inputs: [
            {
              content: "original secret",
            },
          ],
        };
        const summaries = [];
        const $ = {
          export(key, value) {
            assert.equal(key, "$summary");
            summaries.push(value);
          },
        };
        const call = () => action.run.call(runtime(phase, result, stopOnBlock), {
          $,
        });
        if (stopOnBlock) {
          await assert.rejects(call, /without valid modified content/);
        } else {
          const normalized = await call();
          assert.equal(normalized.allowed, false);
          assert.equal(normalized.blocked, true);
          assert.equal(normalized.action, policy);
        }
        assert.equal(summaries.length, 1);
        assert.match(summaries[0], /content blocked by DeepKeep/);
      });
    }
  }

  test(`${action.key}/${phase} stops on a malformed response`, async () => {
    await assert.rejects(() => action.run.call(runtime(phase, {}, true), {
      $: {
        export() {},
      },
    }), /Invalid DeepKeep moderation response/);
  });

  test(`${action.key}/${phase} preserves a valid empty replacement`, async () => {
    const result = {
      verbosity: [
        {
          details: {
            guardrail_action: "redact",
            modified: [
              {
                content: "",
              },
            ],
          },
        },
      ],
    };
    const normalized = await action.run.call(runtime(phase, result, true), {
      $: {
        export() {},
      },
    });
    assert.equal(normalized.allowed, true);
    assert.equal(normalized.blocked, false);
    assert.equal(normalized.processedText, "");
  });
}
