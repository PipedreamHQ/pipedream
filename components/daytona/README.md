# Overview

Daytona provides secure, elastic sandbox infrastructure for AI agents. Each sandbox is a complete, isolated environment that is fully programmable, spun up on demand, and built for autonomous use without human intervention.

Using Pipedream, you can integrate Daytona into any automated workflow: create sandboxes from snapshots or custom images, clone repositories, execute code and shell commands, expose running services via preview URLs, and manage the full sandbox lifecycle — all as composable steps alongside thousands of other apps.

# Example Use Cases

- **AI Code Execution Pipeline**: Trigger a workflow when a new message arrives in Slack, send the message to an AI model (e.g., OpenAI) to generate code, then execute that code safely in a Daytona sandbox using the **Run Code** action and return the results back to Slack.

- **Automated Testing in Isolated Environments**: When a pull request is opened on GitHub, create a Daytona sandbox, **Clone the Git Repository** into it, run the test suite with **Run Command**, and post the results as a PR comment, all without touching your local infrastructure.

- **On-Demand Dev Environments**: Use a webhook or form trigger to spin up a Daytona sandbox, clone a repo, run setup commands via **Run Command** (e.g., `npm install`), start a dev server, and share the **Preview Link** with your team for review.

# Getting Started

## Authentication

Daytona uses API key-based authentication. To connect your Daytona account:

1. Go to [app.daytona.io/dashboard/keys](https://app.daytona.io/dashboard/keys)
2. Click **Create Key** and generate a new API key
3. In Pipedream, add a new Daytona connection and paste your API key

The same API key works for Daytona v0 and v2.

## Daytona v0 and v2

Daytona has two APIs, and each has its own sandboxes. Set **API Version** in **Create Sandbox** to choose one:

- **v2**: use this if your Daytona account is new. New accounts can create only GPU sandboxes on v0.
- **v0**: the default, so existing integrations keep working. Use it for sandboxes and snapshots that you already have on v0.

Actions that take a **Sandbox ID** work with both. They recognize a v2 sandbox by its ID, which starts with `sbx_`.

What is different on v2:

| | v0 | v2 |
|---|---|---|
| Default image | Has Python and Node.js | Has Python, but no Node.js. For Node.js, set **Image**, e.g. to `node:22-bookworm-slim` |
| Default user and directory | `daytona`, `/home/daytona` | `root`, `/root` |
| **Snapshot ID** | A snapshot | An image that was pulled or built on v2. **List Snapshots** with **API Version** `v2` lists them. A snapshot from v0 could not be started on v2 yet in December 2026 |
| **Image**, for an account in the `eu` region | Available | Import the image in Daytona first, to an EU region, and set **Snapshot ID** to its name |
| **Auto Stop Interval** | Stops an idle sandbox | The same. The sandbox also stops 24 hours after its last start |
| **Ephemeral** | Deletes the sandbox when it stops | Deletes the sandbox instead of stopping it. It can't be stopped |
| **Auto Archive Interval**, **Auto Delete Interval** above 0, **Public** | Available | Not available |
| TypeScript and JavaScript in **Run Code** | Run on Node.js | Run on Deno |
| **Revoke SSH Access** | Available | Not available. SSH access ends when it expires, after 24 hours at most |
| Longest wait or run in one action | Until Pipedream stops the action | 240 seconds |

Accounts with a custom API URL can use only v0, because v2 runs only on Daytona Cloud.

## Available Actions

| Action | Description |
|---|---|
| **Clone Git Repository** | Clone a public or private Git repository into a sandbox |
| **Create Sandbox** | Create a new isolated sandbox with configurable language, resources, and lifecycle settings |
| **Delete Sandbox** | Permanently delete a sandbox and all its data |
| **Get Sandbox** | Retrieve details about a specific sandbox |
| **Get Preview Link** | Get a preview URL for a service running on a specific port in a sandbox |
| **List Sandboxes** | List sandboxes with optional label filtering and pagination |
| **List Snapshots** | List available sandbox snapshots (pre-configured templates), or the images on v2 |
| **List Volumes** | List the volumes that a sandbox can mount |
| **Start Sandbox** | Start a stopped sandbox |
| **Stop Sandbox** | Stop a running sandbox |
| **Run Command** | Execute a shell command inside a sandbox |
| **Run Code** | Execute Python, TypeScript, or JavaScript code inside a sandbox |
| **Create SSH Access** | Generate a time-limited SSH access token for a sandbox |
| **Revoke SSH Access** | Revoke an SSH access token (v0 only) |
| **Wait Until Stopped** | Wait for a sandbox to reach the stopped state |

## Links

- [Daytona Documentation](https://www.daytona.io/docs)
- [Daytona v2 Documentation](https://www.daytona.com/docs)
- [Daytona Dashboard](https://app.daytona.io)
- [Daytona TypeScript SDK](https://www.daytona.io/docs/en/typescript-sdk)
- [API Reference](https://www.daytona.io/docs/en/tools/api)

# Troubleshooting

## Toolbox actions fail with a validation error

Actions that interact with a running sandbox (Run Code, Run Command, Clone Git Repository, Get Preview Link) require the sandbox to be in a **started** state. If your sandbox has auto-stopped due to inactivity, run **Start Sandbox** before these actions. It does nothing if the sandbox is already running.

## Create Sandbox fails with "Total CPU limit exceeded. Maximum allowed: 0."

[New Daytona accounts](https://www.daytona.com/docs/v0/limits#new-accounts) can create only GPU sandboxes on v0. Set **API Version** to `v2`.

## Create Sandbox fails because the sandbox did not start in time

On v2, a new sandbox can wait for free capacity. If it has not started after **Timeout** seconds (60 by default, 240 at most), the action deletes it and fails. Try again later, or set a longer **Timeout**.

## A command takes longer than 240 seconds

On v2, **Run Command** stops a command after 240 seconds. Run longer commands in the background and write their output to a file, then read the file with another **Run Command**:

```bash
nohup ./long-task.sh > /tmp/task.log 2>&1 &
```

A background task doesn't keep a v2 sandbox running: the sandbox still stops after its **Auto Stop Interval**, which is 15 idle minutes by default. For longer tasks, create the sandbox with a longer interval, or with `0` to turn it off, and stop or delete the sandbox when the task is done. The limit of 24 hours still applies.

## Clone Git Repository returns a 400 error

The destination path likely already exists in the sandbox from a previous run. Use a unique path for each execution, or add a **Run Command** step before the clone to remove the existing directory:

```bash
rm -rf /path/to/destination
```

## Private repository clone fails with authentication error

Ensure you are passing your Git **username** (not email) and a valid **personal access token (PAT)** with repository read access in the **Password / Token** field — not your account password.

GitHub **fine-grained tokens** may not work reliably with git operations over HTTPS. If cloning fails, use a **classic token** instead: go to **GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)** and generate one with the `repo` scope.

## API key errors

Verify your API key is valid and has not expired at [app.daytona.io/dashboard/keys](https://app.daytona.io/dashboard/keys). API keys can be scoped — ensure the key has permissions for the operations you are performing (e.g., `write:sandboxes` to create sandboxes).
