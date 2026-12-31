import daytona from "../../daytona.app.mjs";
import {
  parseObject,
  parseStringMap,
  toV2SandboxOptions,
} from "../../common/utils.mjs";

export default {
  key: "daytona-create-sandbox",
  name: "Create Sandbox",
  description: "Create a sandbox and wait until it has started. Set `apiVersion` to `v2` for a new Daytona account, which can create only GPU sandboxes on `v0`. Provide a **Snapshot** to create from a pre-built template, an **Image** to create from a custom Docker image, or neither to use the Daytona default. **Snapshot takes precedence over Image** if both are provided. Pass the returned `id` to **Run Command**, **Run Code**, or **Clone Git Repository**, and use **Delete Sandbox** when you are done. See the [v2 documentation](https://www.daytona.com/docs/sandboxes). [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/daytona/#create)",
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
    apiVersion: {
      propDefinition: [
        daytona,
        "apiVersion",
      ],
    },
    name: {
      type: "string",
      label: "Name",
      description: "The name of the Sandbox, e.g. `report-builder`",
      optional: true,
    },
    snapshotId: {
      propDefinition: [
        daytona,
        "snapshotId",
        ({ apiVersion }) => ({
          apiVersion,
        }),
      ],
      description: "Pre-built snapshot to use as the sandbox base, e.g. `b6d2c7a4-1f0e-4c3b-9a58-7e2d4c6f8a10`. On v2, the ID or name of an image, e.g. `img_7HqXw2LkPz9RtVbNcMdFgJ`. Use **List Snapshots** with the same API version to find it. **Takes precedence over Image if both are provided.** If neither Snapshot nor Image is specified, the Daytona default is used.",
      optional: true,
    },
    image: {
      type: "string",
      label: "Image",
      description: "Custom Docker image to use for the Sandbox (e.g. `python:3.12-slim`). Only used when no **Snapshot** is specified. Supports public registry images.",
      optional: true,
    },
    cpu: {
      type: "integer",
      label: "CPU",
      description: "Number of CPU cores to allocate, e.g. `2`. On v0, only applies when using a custom **Image**, not a Snapshot. On v2, 1 core is 2 vCPUs.",
      optional: true,
      min: 1,
    },
    memory: {
      type: "integer",
      label: "Memory (GiB)",
      description: "Amount of memory in GiB to allocate, e.g. `4`. On v0, only applies when using a custom **Image**, not a Snapshot.",
      optional: true,
      min: 1,
    },
    disk: {
      type: "integer",
      label: "Disk (GiB)",
      description: "Amount of disk space in GiB to allocate, e.g. `10`. On v0, only applies when using a custom **Image**, not a Snapshot.",
      optional: true,
      min: 1,
    },
    autoArchiveInterval: {
      type: "integer",
      label: "Auto Archive Interval",
      description: "Auto-archive interval in minutes, e.g. `1440` (0 means the maximum interval will be used). Default is 7 days. Not available on v2.",
      optional: true,
    },
    autoDeleteInterval: {
      type: "integer",
      label: "Auto Delete Interval",
      description: "Auto-delete interval in minutes, e.g. `60` (negative value means disabled, 0 means delete immediately upon stopping). By default, auto-delete is disabled. On v2, only `0` and negative values are available.",
      optional: true,
    },
    autoStopInterval: {
      type: "integer",
      label: "Auto Stop Interval",
      description: "Auto-stop interval in idle minutes, e.g. `30` (0 means disabled). Default is 15 minutes. A v2 sandbox also stops 24 hours after its last start, even if it is in use.",
      optional: true,
    },
    envVars: {
      type: "object",
      label: "Environment Variables",
      description: "Optional environment variables to set in the Sandbox, e.g. `{\"NODE_ENV\": \"test\"}`",
      optional: true,
    },
    ephemeral: {
      type: "boolean",
      label: "Ephemeral",
      description: "Whether the Sandbox should be ephemeral, e.g. `true`. If true, autoDeleteInterval will be set to 0. An ephemeral v2 sandbox is deleted instead of stopped.",
      optional: true,
    },
    labels: {
      propDefinition: [
        daytona,
        "labels",
      ],
      description: "Labels to set on the Sandbox, e.g. `{\"team\": \"docs\"}`. **List Sandboxes** can filter by them.",
    },
    language: {
      type: "string",
      label: "Language",
      description: "Programming language that **Run Code** uses, e.g. `typescript`. Defaults to `python` if not specified.",
      optional: true,
      options: [
        "python",
        "javascript",
        "typescript",
      ],
    },
    networkAllowList: {
      type: "string",
      label: "Network Allow List",
      description: "Comma-separated list of allowed CIDR network addresses for the Sandbox (e.g. `208.80.154.232/32,199.16.156.103/32`). Everything else is blocked.",
      optional: true,
    },
    networkBlockAll: {
      type: "boolean",
      label: "Network Block All",
      description: "Whether to block all network access for the Sandbox, e.g. `true`",
      optional: true,
    },
    public: {
      type: "boolean",
      label: "Public",
      description: "Is the Sandbox port preview public? e.g. `true`. Not available on v2.",
      optional: true,
    },
    user: {
      type: "string",
      label: "User",
      description: "Optional OS user to use for the Sandbox, e.g. `root`",
      optional: true,
    },
    volumes: {
      type: "object",
      label: "Volumes",
      description: "Optional array of volumes to mount to the Sandbox, e.g. `[{\"volumeId\": \"vol_123\", \"mountPath\": \"/data\"}]`. Find the volume ID on the Volumes page of the Daytona dashboard ([v0](https://app.daytona.io/dashboard/volumes), [v2](https://app.daytona.com/dashboard/volumes)). [See the documentation](https://www.daytona.io/docs/en/typescript-sdk/daytona/#volumemount) for more details.",
      optional: true,
    },
    timeout: {
      propDefinition: [
        daytona,
        "timeout",
      ],
    },
  },
  async run({ $ }) {
    if (this.apiVersion === "v2") {
      const response = await this.daytona.createSandboxV2({
        snapshotId: this.snapshotId,
        image: this.image,
        options: toV2SandboxOptions(this),
      }, this.timeout);
      $.export("$summary", `Successfully created v2 sandbox with ID ${response.id}`);
      return response;
    }

    const baseParams = {
      name: this.name,
      autoArchiveInterval: this.autoArchiveInterval,
      autoDeleteInterval: this.autoDeleteInterval,
      autoStopInterval: this.autoStopInterval,
      envVars: parseStringMap(this.envVars),
      ephemeral: this.ephemeral,
      labels: parseObject(this.labels),
      language: this.language,
      networkAllowList: this.networkAllowList,
      networkBlockAll: this.networkBlockAll,
      public: this.public,
      user: this.user,
      volumes: parseObject(this.volumes),
    };

    let params;
    if (this.snapshotId) {
      // Snapshot always wins — image and resources don't apply
      params = {
        ...baseParams,
        snapshot: this.snapshotId,
      };
    } else if (this.image) {
      // Custom image — attach resources only if at least one field is set
      const resources = (this.cpu || this.memory || this.disk)
        ? {
          cpu: this.cpu,
          memory: this.memory,
          disk: this.disk,
        }
        : undefined;
      params = {
        ...baseParams,
        image: this.image,
        resources,
      };
    } else {
      // Neither specified — Daytona uses its default snapshot
      params = baseParams;
    }

    const options = {
      timeout: this.timeout,
    };
    const response = await this.daytona.createSandbox(params, options);
    $.export("$summary", `Successfully created sandbox with ID ${response.id}`);
    return response;
  },
};
