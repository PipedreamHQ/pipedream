import assert from "node:assert/strict";
import test from "node:test";
import deepkeep from "../deepkeep.app.mjs";

test("normalizeModerationResult fails closed for unsupported-only guardrail actions", () => {
  const result = {
    flagged: true,
    verbosity: [
      {
        details: {
          guardrail_action: "quarantine",
        },
      },
    ],
  };

  const normalized = deepkeep.methods.normalizeModerationResult.call(
    deepkeep.methods,
    result,
    "hello",
  );

  assert.equal(normalized.allowed, false);
  assert.equal(normalized.blocked, true);
  assert.equal(normalized.action, "quarantine");
  assert.equal(normalized.processedText, "hello");
});

test("normalizeModerationResult fails closed when supported and unsupported actions are present", () => {
  const result = {
    flagged: true,
    verbosity: [
      {
        details: {
          guardrail_action: "redact",
          modified: [
            {
              content: "[redacted]",
            },
          ],
        },
      },
      {
        details: {
          guardrail_action: "quarantine",
        },
      },
    ],
  };

  const normalized = deepkeep.methods.normalizeModerationResult.call(
    deepkeep.methods,
    result,
    "hello",
  );

  assert.equal(normalized.allowed, false);
  assert.equal(normalized.blocked, true);
  assert.equal(normalized.action, "quarantine");
  assert.equal(normalized.processedText, "[redacted]");
});

function normalize(result) {
  return deepkeep.methods.normalizeModerationResult.call(
    deepkeep.methods,
    result,
    "original secret",
  );
}

function replacementResult(action, modified) {
  return {
    verbosity: [
      {
        details: {
          guardrail_action: action,
          modified,
        },
      },
    ],
  };
}

for (const action of [
  "redact",
  "modify",
]) {
  const invalidReplacements = [
    undefined,
    null,
    [],
    {},
    "not an array",
    [
      null,
    ],
    [
      {},
    ],
    [
      {
        content: null,
      },
    ],
    [
      {
        content: 123,
      },
    ],
    [
      {
        content: "safe",
      },
      {},
    ],
  ];

  invalidReplacements.forEach((modified, index) => {
    test(`${action} blocks invalid replacement ${index}, even with echoed input`, () => {
      const result = replacementResult(action, modified);
      result.inputs = [
        {
          content: "original secret",
        },
      ];
      const normalized = normalize(result);
      assert.equal(normalized.allowed, false);
      assert.equal(normalized.blocked, true);
      assert.match(
        deepkeep.methods.blockReason.call(deepkeep.methods, normalized),
        /without valid modified content/,
      );
    });
  });

  for (const content of [
    "",
    "safe",
  ]) {
    test(`${action} applies explicit replacement ${JSON.stringify(content)}`, () => {
      const normalized = normalize(replacementResult(action, [
        {
          content,
        },
      ]));
      assert.equal(normalized.allowed, true);
      assert.equal(normalized.blocked, false);
      assert.equal(normalized.processedText, content);
    });
  }
}

const malformedResults = [
  undefined,
  null,
  [],
  {},
  {
    verbosity: null,
  },
  {
    verbosity: {},
  },
  {
    verbosity: "invalid",
  },
  {
    verbosity: [
      null,
    ],
  },
  {
    verbosity: [
      {},
    ],
  },
  {
    verbosity: [
      {
        details: [],
      },
    ],
  },
];

malformedResults.forEach((result, index) => {
  test(`malformed moderation response ${index} blocks`, () => {
    const normalized = normalize(result);
    assert.equal(normalized.allowed, false);
    assert.equal(normalized.blocked, true);
    assert.equal(normalized.action, "block");
    assert.equal(
      deepkeep.methods.blockReason.call(deepkeep.methods, normalized),
      "Invalid DeepKeep moderation response.",
    );
  });
});

for (const action of [
  "",
  false,
  0,
  [],
  {},
  "constructor",
  "__proto__",
]) {
  test(`unsupported action ${JSON.stringify(action)} cannot bypass blocking`, () => {
    const normalized = normalize(replacementResult(action));
    assert.equal(normalized.allowed, false);
    assert.equal(normalized.blocked, true);
    assert.equal(normalized.action, String(action));
  });
}

test("a valid policy replacement cannot hide another incomplete modifying policy", () => {
  const result = replacementResult("redact", [
    {
      content: "safe",
    },
  ]);
  result.verbosity.push({
    details: {
      guardrail_action: "modify",
    },
  });
  assert.equal(normalize(result).blocked, true);
  result.verbosity.reverse();
  assert.equal(normalize(result).blocked, true);
});

test("modified text on a non-modifying policy is not a replacement", () => {
  const result = replacementResult("redact");
  result.verbosity.push({
    details: {
      guardrail_action: "alert",
      modified: [
        {
          content: "not a replacement",
        },
      ],
    },
  });
  assert.equal(normalize(result).blocked, true);
});

test("valid no-action and alert decisions still allow", () => {
  for (const result of [
    {
      verbosity: [],
    },
    replacementResult("alert"),
    replacementResult(null),
  ]) {
    const normalized = normalize(result);
    assert.equal(normalized.allowed, true);
    assert.equal(normalized.blocked, false);
    assert.equal(normalized.processedText, "original secret");
  }
});

test("the latest explicit modified content is preserved", () => {
  const result = replacementResult("redact", [
    {
      content: "first",
    },
    {
      content: "last",
    },
  ]);
  assert.equal(normalize(result).processedText, "last");
});
