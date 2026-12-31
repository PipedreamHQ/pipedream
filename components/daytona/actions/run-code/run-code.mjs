import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-run-code",
  name: "Run Code",
  description: "Run Python, TypeScript, or JavaScript code in a sandbox. Returns the `exitCode` and the output in `result`. The language is the one that **Create Sandbox** set, `python` by default. On v2, TypeScript and JavaScript run on Deno. The sandbox must be running: use **Start Sandbox** first if it may have stopped. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/process/#coderun)",
  version: "0.1.0",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    daytona,
    sandboxId: {
      propDefinition: [
        daytona,
        "sandboxId",
      ],
    },
    code: {
      type: "string",
      label: "Code",
      description: "The code to execute in the sandbox. E.g. `print('Hello, World!')` for Python or `console.log('Hello, World!')` for JavaScript/TypeScript.",
    },
    timeout: {
      propDefinition: [
        daytona,
        "executionTimeout",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.daytona.runCode(
      this.sandboxId,
      this.code,
      undefined,
      this.timeout,
    );
    $.export("$summary", "Successfully executed code in sandbox");
    return response;
  },
};
