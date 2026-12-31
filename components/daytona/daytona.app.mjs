import { randomUUID } from "crypto";
import { ConfigurationError } from "@pipedream/platform";
import { Daytona as DaytonaV0 } from "@daytonaio/sdk";
import { Daytona as DaytonaV2 } from "@daytona/sdk";
import {
  API_VERSIONS,
  CLEANUP_SECONDS,
  DEFAULT_LIMIT,
  LANGUAGE_LABEL,
  MAX_PAGE_SIZE,
  MAX_WAIT_SECONDS,
  WAIT_MARGIN_SECONDS,
} from "./common/constants.mjs";
import {
  isDaytonaCloud,
  isV2SandboxId,
  parseObject,
  parseStringMap,
  takePage,
  toSandboxData,
  toWaitSeconds,
} from "./common/utils.mjs";

export default {
  type: "app",
  app: "daytona",
  propDefinitions: {
    apiVersion: {
      type: "string",
      label: "API Version",
      description: "The Daytona API to use: `v0` or `v2`, e.g. `v2`. New Daytona accounts can create only GPU sandboxes on `v0`, so they need `v2`: on `v0`, they get the error `Total CPU limit exceeded. Maximum allowed: 0.` Each version has its own sandboxes. Defaults to `v0`.",
      options: API_VERSIONS,
      optional: true,
      default: "v0",
    },
    snapshotId: {
      type: "string",
      label: "Snapshot ID",
      description: "The ID of a snapshot, e.g. `b6d2c7a4-1f0e-4c3b-9a58-7e2d4c6f8a10`. On `v2`, the ID of an image that was pulled or built there, e.g. `img_7HqXw2LkPz9RtVbNcMdFgJ`. Use **List Snapshots** with the same API version to find it (the `id` field).",
      async options({
        page, apiVersion,
      }) {
        const { items: snapshots } = await this.listSnapshots(page + 1, DEFAULT_LIMIT, apiVersion);
        return snapshots?.map((snapshot) => ({
          label: snapshot.name ?? snapshot.id,
          value: snapshot.id,
        })) || [];
      },
    },
    sandboxId: {
      type: "string",
      label: "Sandbox ID",
      description: "The ID of a sandbox, e.g. `sbx_4fGh7JkLm9NpQrStUvWxYz-us-east-iad-2` (v2) or `3f1c1d5e-6f0f-4f58-9d5e-0f7c1c0f9a11` (v0). Use **List Sandboxes** to find it (the `id` field).",
      async options({ page }) {
        // This prop accepts sandboxes of both versions. v2 exists only on Daytona Cloud.
        const versions = API_VERSIONS.filter((version) =>
          version === "v0" || isDaytonaCloud(this.$auth.api_url));
        const lists = await Promise.allSettled(versions.map((version) =>
          this.listSandboxes({}, page + 1, DEFAULT_LIMIT, version)));
        const failed = lists.filter(({ status }) => status === "rejected");
        if (failed.length === lists.length) throw failed[0].reason;
        failed.forEach(({ reason }) => console.log(`Some sandboxes are missing: ${reason.message}`));
        return lists.flatMap(({ value }) => value?.items ?? []).map((sandbox) => ({
          label: sandbox.name,
          value: sandbox.id,
        }));
      },
    },
    labels: {
      type: "object",
      label: "Labels",
      description: "Labels of the sandbox, e.g. `{\"team\": \"docs\"}`",
      optional: true,
    },
    timeout: {
      type: "integer",
      label: "Timeout",
      description: "How long to wait for the sandbox, in seconds, e.g. `120`. Defaults to `60`. `0` means no timeout. On v2, the action waits 240 seconds at most, also with `0`.",
      optional: true,
      min: 0,
    },
    executionTimeout: {
      type: "integer",
      label: "Timeout",
      description: "The longest time that the command or code may run, in seconds, e.g. `120`. If it takes longer, it is stopped and the action fails. `0` or empty means no limit on v0, and 240 seconds on v2, which is the maximum there.",
      optional: true,
      min: 0,
    },
    page: {
      type: "integer",
      label: "Page",
      description: "The page number to return, starting at 1, e.g. `2`",
      optional: true,
      default: 1,
      min: 1,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "The number of items to return per page, e.g. `50`",
      optional: true,
      default: 100,
      min: 1,
    },
  },
  methods: {
    /**
     * Creates and returns a new Daytona SDK client for the v0 API, authenticated
     * with the user's API key, API URL, and target region. SDK 2.x accepts no
     * custom API URL, so v0 stays on the 0.x SDK.
     *
     * @returns {DaytonaV0} Authenticated Daytona v0 client instance
     */
    _client() {
      return new DaytonaV0({
        apiKey: this.$auth.api_key,
        apiUrl: this.$auth.api_url,
        target: this.$auth.target,
      });
    },
    /**
     * Creates and returns a new Daytona SDK client for the v2 API,
     * authenticated with the user's API key.
     *
     * @param {number} [requestTimeoutSeconds=60] - The longest time for a request that
     * is not a wait
     * @returns {DaytonaV2Client} Authenticated Daytona v2 client instance
     */
    _clientV2(requestTimeoutSeconds) {
      if (!isDaytonaCloud(this.$auth.api_url)) {
        throw new ConfigurationError("Daytona v2 is available only on Daytona Cloud, but this account has a custom API URL. Use v0 sandboxes with this account.");
      }
      return new DaytonaV2({
        apiKey: this.$auth.api_key,
        requestTimeoutSeconds,
      }).v2;
    },
    /**
     * Retrieves the SDK object of a sandbox, for calls on it. It holds API clients
     * and can't be serialized, so actions return `toSandboxData(sandbox)` instead.
     *
     * @param {string} sandboxId - The ID of a v0 or v2 sandbox
     * @returns {Promise<Sandbox>} The sandbox instance
     */
    _getSandbox(sandboxId) {
      const client = isV2SandboxId(sandboxId)
        ? this._clientV2()
        : this._client();
      return client.get(sandboxId);
    },
    /**
     * Retrieves a sandbox by its ID.
     *
     * @param {string} sandboxId - The ID of the sandbox to retrieve
     * @returns {Promise<Object>} The sandbox data
     */
    async getSandbox(sandboxId) {
      return toSandboxData(await this._getSandbox(sandboxId));
    },
    /**
     * Returns one page of sandboxes, optionally filtered by labels.
     *
     * @param {Object} [labels={}] - Key-value label filters
     * @param {number} [page=1] - Page number (1-indexed)
     * @param {number} [limit=DEFAULT_LIMIT] - Max results per page
     * @param {string} [apiVersion="v0"] - `v0` or `v2`
     * @returns {Promise<{items: Object[], page: number}>} The sandboxes of that page
     */
    async listSandboxes(labels = {}, page = 1, limit = DEFAULT_LIMIT, apiVersion = "v0") {
      const pageSize = Math.min(limit, MAX_PAGE_SIZE);
      const sandboxes = apiVersion === "v2"
        ? this._clientV2().searchIter({
          labels: parseStringMap(labels),
          limit: pageSize,
        })
        : this._client().list({
          labels: parseObject(labels),
          limit: pageSize,
        });
      const items = await takePage(sandboxes, page, limit);
      return {
        items: items.map(toSandboxData),
        page,
      };
    },
    /**
     * Returns one page of snapshots. On v2, these are the images of the project that
     * a sandbox can start from.
     *
     * @param {number} [page=1] - Page number (1-indexed)
     * @param {number} [limit=DEFAULT_LIMIT] - Max results per page
     * @param {string} [apiVersion="v0"] - `v0` or `v2`
     * @returns {Promise<PaginatedSnapshots>} Paginated snapshot list
     */
    async listSnapshots(page = 1, limit = DEFAULT_LIMIT, apiVersion = "v0") {
      if (apiVersion === "v2") {
        const images = this._clientV2().images.iter({
          limit: Math.min(limit, MAX_PAGE_SIZE),
        });
        // v2 also lists snapshots copied from v0. They are ready, but in an outdated format,
        // and can't start yet.
        const canStart = ({
          status, formatOutdated,
        }) => status === "ready" && !formatOutdated;
        return {
          items: await takePage(images, page, limit, canStart),
          page,
        };
      }
      return this._client().snapshot.list(page, limit);
    },
    /**
     * Returns one page of volumes.
     *
     * @param {number} [page=1] - Page number (1-indexed)
     * @param {number} [limit=DEFAULT_LIMIT] - Max results per page
     * @param {string} [apiVersion="v0"] - `v0` or `v2`
     * @returns {Promise<{items: Volume[], page: number}>} The volumes of that page
     */
    async listVolumes(page = 1, limit = DEFAULT_LIMIT, apiVersion = "v0") {
      const volumes = apiVersion === "v2"
        ? this._clientV2().volumes.iter({
          limit: Math.min(limit, MAX_PAGE_SIZE),
        })
        : await this._client().volume.list();
      return {
        items: await takePage(volumes, page, limit),
        page,
      };
    },
    /**
     * Creates a new v0 sandbox from a snapshot, image, or the default snapshot.
     *
     * @param {Object} [params={}] - Snapshot or image creation parameters
     * @param {Object} [options={}] - Additional options (e.g. timeout)
     * @returns {Promise<Object>} The data of the created sandbox
     */
    async createSandbox(params = {}, options = {}) {
      return toSandboxData(await this._client().create(params, options));
    },
    /**
     * Creates a new v2 sandbox and waits until it has started. v2 can queue a
     * create until it has free capacity, so a sandbox that does not start in time
     * is deleted: it could start later, with nobody using it.
     *
     * @param {Object} params - Creation parameters
     * @param {string} [params.snapshotId] - ID or name of an image on v2
     * @param {string} [params.image] - Registry image to import, without a `snapshotId`
     * @param {CreateSandboxOptions} [params.options] - Options of the v2 SDK
     * @param {number} [timeout] - Timeout in seconds, image import included
     * @returns {Promise<Object>} The data of the created sandbox
     */
    async createSandboxV2({
      snapshotId, image, options,
    }, timeout) {
      const client = this._clientV2(CLEANUP_SECONDS);
      const waitSeconds = toWaitSeconds(timeout);
      const deadline = Date.now() + waitSeconds * 1000;
      const secondsLeft = () => Math.max(1, Math.round((deadline - Date.now()) / 1000));

      let source = snapshotId;
      if (!source && image) {
        try {
          ({ id: source } = await client.images.pull(image, {
            timeoutSeconds: secondsLeft(),
          }));
        } catch (error) {
          const hint = error.code === "REQUEST_TIMEOUT"
            ? "Daytona keeps importing it, so try again in a minute."
            : "Check its name, and that Daytona can access its registry.";
          throw new Error(`Daytona could not import the image \`${image}\`: ${error.message}. ${hint}`);
        }
      }

      const createOptions = {
        ...options,
        region: this.$auth.target || undefined,
        // Without a key, a second create with the same name returns the first sandbox
        idempotencyKey: randomUUID(),
        createTimeoutSeconds: secondsLeft(),
      };
      // The SDK repeats a create that is refused for lack of capacity for up to `waitSeconds`,
      // and then waits as long again for the answer. Together they have to fit in the time left.
      const create = () => client.create(source, {
        ...createOptions,
        waitSeconds: Math.ceil(secondsLeft() / 2),
      });

      let sandbox;
      let isUnconfirmed = false;
      try {
        sandbox = await create().catch((error) => {
          if (!error.idempotencyKey) throw error;
          // The answer got lost, so the sandbox may exist. The same key returns it.
          isUnconfirmed = true;
          return create();
        });
        if (sandbox.state !== "started") {
          await sandbox.wait({
            until: "started",
            timeoutSeconds: secondsLeft() + WAIT_MARGIN_SECONDS,
          });
        }
      } catch (error) {
        const sandboxId = sandbox?.id ?? error.sandboxId;
        if (sandboxId) {
          const outcome = await client.delete(sandboxId, {
            timeoutSeconds: CLEANUP_SECONDS,
          }).then(() => "It was deleted.", () => "Use **Delete Sandbox** to make sure that it is deleted.");
          throw new Error(`Sandbox ${sandboxId} did not start within ${waitSeconds} seconds. ${outcome} Reason: ${error.message}`);
        }
        if (isUnconfirmed) {
          throw new Error(`Daytona did not confirm the new sandbox, but it may exist. Check **List Sandboxes** with API Version \`v2\`. Reason: ${error.message}`);
        }
        if (snapshotId && error.statusCode === 404) {
          throw new Error(`Daytona v2 can't start a sandbox from \`${snapshotId}\`: ${error.message}. It has to be an image that was pulled or built on v2. **List Snapshots** with API Version \`v2\` shows them.`);
        }
        throw error;
      }
      return toSandboxData(sandbox);
    },
    /**
     * Permanently deletes a sandbox.
     *
     * @param {string} sandboxId - The ID of the sandbox to delete
     * @param {number} [timeout] - Timeout in seconds (0 means no timeout)
     * @returns {Promise<void>}
     */
    async deleteSandbox(sandboxId, timeout) {
      const sandbox = await this._getSandbox(sandboxId);
      if (isV2SandboxId(sandboxId)) {
        return sandbox.delete({
          timeoutSeconds: toWaitSeconds(timeout),
        });
      }
      return sandbox.delete(timeout);
    },
    /**
     * Starts a stopped sandbox and waits for it to be ready. A sandbox that is
     * already running stays as it is.
     *
     * @param {string} sandboxId - The ID of the sandbox to start
     * @param {number} [timeout] - Timeout in seconds (0 means no timeout)
     * @returns {Promise<void>}
     */
    async startSandbox(sandboxId, timeout) {
      const sandbox = await this._getSandbox(sandboxId);
      if (!isV2SandboxId(sandboxId)) {
        return sandbox.start(timeout);
      }
      if (sandbox.state === "started") return;

      const waitSeconds = toWaitSeconds(timeout);
      const isStarting = sandbox.startPending || [
        "queued",
        "creating",
        "starting",
      ].includes(sandbox.state);
      if (isStarting) {
        // v2 refuses a second start, so follow the first one
        await sandbox.wait({
          until: "started",
          timeoutSeconds: waitSeconds,
        });
        return;
      }

      const options = {
        // v2 can queue a start until it has free capacity. After this time it gives up,
        // and the sandbox is stopped again.
        queueTimeoutSeconds: waitSeconds,
        timeoutSeconds: waitSeconds + WAIT_MARGIN_SECONDS,
      };
      if (sandbox.state === "paused") {
        // start() would discard the memory of a paused sandbox
        return sandbox.resume(options);
      }
      return sandbox.start(options);
    },
    /**
     * Stops a running sandbox.
     *
     * @param {string} sandboxId - The ID of the sandbox to stop
     * @param {number} [timeout] - Timeout in seconds (0 means no timeout)
     * @returns {Promise<void>}
     */
    async stopSandbox(sandboxId, timeout) {
      const sandbox = await this._getSandbox(sandboxId);
      if (isV2SandboxId(sandboxId)) {
        return sandbox.stop({
          timeoutSeconds: toWaitSeconds(timeout),
        });
      }
      return sandbox.stop(timeout);
    },
    /**
     * Executes a shell command inside a sandbox.
     *
     * @param {string} sandboxId - The ID of the sandbox
     * @param {string} command - Shell command to execute
     * @param {string} [cwd] - Working directory for the command
     * @param {number} [timeout] - Timeout in seconds (0 means no timeout)
     * @returns {Promise<ExecuteResponse>} Command execution result
     */
    async runCommand(sandboxId, command, cwd, timeout) {
      const sandbox = await this._getSandbox(sandboxId);
      if (!isV2SandboxId(sandboxId)) {
        return sandbox.process.executeCommand(command, cwd, undefined, timeout);
      }
      const seconds = toWaitSeconds(timeout, MAX_WAIT_SECONDS);
      const {
        reason, exitCode, signal, output, stdout, stderr,
      } = await sandbox.exec(command, {
        cwd,
        executionTimeoutSeconds: seconds,
      });
      if (reason === "timed_out") {
        throw new Error(`The command was stopped after ${seconds} seconds. Output so far: ${output}`);
      }
      return {
        exitCode,
        signal,
        result: output,
        stdout,
        stderr,
      };
    },
    /**
     * Executes code inside a sandbox using the appropriate language runtime.
     *
     * @param {string} sandboxId - The ID of the sandbox
     * @param {string} code - Code to execute
     * @param {CodeRunParams} [params] - Optional code execution parameters (v0)
     * @param {number} [timeout] - Timeout in seconds (0 means no timeout)
     * @returns {Promise<ExecuteResponse>} Code execution result
     */
    async runCode(sandboxId, code, params, timeout) {
      const sandbox = await this._getSandbox(sandboxId);
      if (!isV2SandboxId(sandboxId)) {
        return sandbox.process.codeRun(code, {
          ...params,
          env: {
            // v0 runs TypeScript with npx, which can add npm's update notice to the output
            NPM_CONFIG_UPDATE_NOTIFIER: "false",
            ...params?.env,
          },
        }, timeout);
      }
      const seconds = toWaitSeconds(timeout, MAX_WAIT_SECONDS);
      const deadline = Date.now() + seconds * 1000;
      const {
        process: {
          reason, exitCode, signal,
        }, logs: {
          stdout, stderr,
        }, error, results,
      } = await sandbox.runCode(code, {
        language: sandbox.labels?.[LANGUAGE_LABEL] ?? "python",
        isolated: true,
        timeoutSeconds: seconds,
      });
      const result = `${stdout}${stderr}${error?.traceback?.join("\n") ?? ""}`;
      // The SDK does not say that the time ran out. The code is killed, or it ends with the
      // error of an interrupt.
      const isInterrupted = reason !== "exited"
        || error?.name === "KeyboardInterrupt"
        || error?.value === "Execution failed";
      if (isInterrupted && Date.now() >= deadline) {
        throw new Error(`The code did not finish within ${seconds} seconds. Output: ${result}`);
      }
      return {
        exitCode,
        signal,
        result,
        stdout,
        stderr,
        error,
        results,
      };
    },
    /**
     * Creates a time-limited SSH access token for a sandbox.
     *
     * @param {string} sandboxId - The ID of the sandbox
     * @param {number} [expiresInMinutes] - Token expiry duration in minutes
     * @returns {Promise<SshAccessDto>} SSH access token and connection details
     */
    async createSshAccess(sandboxId, expiresInMinutes) {
      const sandbox = await this._getSandbox(sandboxId);
      if (!isV2SandboxId(sandboxId)) {
        return sandbox.createSshAccess(expiresInMinutes);
      }
      const {
        accessToken: token, expiresAt,
      } = await sandbox.createAccessToken({
        operations: [
          "ssh",
        ],
        ports: [],
        ttlSeconds: expiresInMinutes && expiresInMinutes * 60,
      });
      return {
        sandboxId,
        token,
        expiresAt,
        sshCommand: `ssh -p ${sandbox.sshGatewayPort} '${sandboxId}#${token}'@${sandbox.sshGatewayHost}`,
      };
    },
    /**
     * Revokes an SSH access token for a v0 sandbox.
     *
     * @param {string} sandboxId - The ID of the sandbox
     * @param {string} token - The SSH access token to revoke
     * @returns {Promise<void>}
     */
    async revokeSshAccess(sandboxId, token) {
      if (isV2SandboxId(sandboxId)) {
        throw new ConfigurationError("SSH access to a v2 sandbox can't be revoked: it ends when the token expires. Set a shorter **Expires In Minutes** in **Create SSH Access**.");
      }
      const sandbox = await this._getSandbox(sandboxId);
      return sandbox.revokeSshAccess(token);
    },
    /**
     * Clones a Git repository into a sandbox.
     *
     * @param {string} sandboxId - The ID of the sandbox
     * @param {string} url - Repository URL to clone from
     * @param {string} path - Destination path inside the sandbox
     * @param {string} [branch] - Branch to clone (defaults to the repo's default branch)
     * @param {string} [commitId] - Specific commit SHA to checkout
     * @param {string} [username] - Git username for authentication
     * @param {string} [password] - Git password or personal access token
     * @returns {Promise<void>}
     */
    async cloneGitRepository(sandboxId, url, path, branch, commitId, username, password) {
      const sandbox = await this._getSandbox(sandboxId);
      if (isV2SandboxId(sandboxId)) {
        return sandbox.git.clone(url, {
          path,
          branch,
          commitId,
          username,
          password,
          timeoutSeconds: MAX_WAIT_SECONDS,
        });
      }
      return sandbox.git.clone(url, path, branch, commitId, username, password);
    },
    /**
     * Returns a preview URL and token for a service running on a specific
     * port in the sandbox.
     *
     * @param {string} sandboxId - The ID of the sandbox
     * @param {number} port - The port the service is listening on
     * @returns {Promise<PortPreviewUrl>} Preview URL and access token
     */
    async getPreviewLink(sandboxId, port) {
      const sandbox = await this._getSandbox(sandboxId);
      if (!isV2SandboxId(sandboxId)) {
        return sandbox.getPreviewLink(port);
      }
      const {
        url, token, expiresAt,
      } = await sandbox.ports.previewLink(port);
      return {
        sandboxId,
        url,
        token,
        expiresAt,
      };
    },
    /**
     * Polls until the sandbox is stopped or destroyed.
     *
     * @param {string} sandboxId - The ID of the sandbox
     * @param {number} [timeout] - Timeout in seconds (0 means no timeout)
     * @returns {Promise<string>} The state that ended the wait
     */
    async waitUntilStopped(sandboxId, timeout) {
      const sandbox = await this._getSandbox(sandboxId);
      if (isV2SandboxId(sandboxId)) {
        await sandbox.wait({
          until: [
            "stopped",
            "destroyed",
          ],
          timeoutSeconds: toWaitSeconds(timeout),
        });
      } else {
        await sandbox.waitUntilStopped(timeout);
      }
      return sandbox.state;
    },
  },
};
