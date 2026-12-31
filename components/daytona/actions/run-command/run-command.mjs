import daytona from "../../daytona.app.mjs";

export default {
  key: "daytona-run-command",
  name: "Run Command",
  description: "Run a shell command in a sandbox. Returns the `exitCode` and the output in `result`. A command that fails doesn't fail this action, so check `exitCode`. If the command was killed, there is a `signal` instead (v2). The sandbox must be running: use **Start Sandbox** first if it may have stopped. [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/process/#executecommand)",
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
    command: {
      type: "string",
      label: "Command",
      description: "The shell command to execute in the sandbox. E.g. `ls -la` or `echo 'Hello World'`",
    },
    cwd: {
      type: "string",
      label: "Working Directory",
      description: "Working directory for command execution, e.g. `workspace/repo`. If not specified, uses the sandbox working directory.",
      optional: true,
    },
    timeout: {
      propDefinition: [
        daytona,
        "executionTimeout",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.daytona.runCommand(
      this.sandboxId,
      this.command,
      this.cwd,
      this.timeout,
    );
    $.export("$summary", `Successfully executed command in sandbox ${this.sandboxId}`);
    return response;
  },
};
