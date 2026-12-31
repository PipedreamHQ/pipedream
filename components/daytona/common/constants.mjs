export const DEFAULT_LIMIT = 100;

// The most items that one request to either Daytona API returns
export const MAX_PAGE_SIZE = 200;

export const API_VERSIONS = [
  "v0",
  "v2",
];

// IDs of v2 sandboxes start with this prefix, IDs of v0 sandboxes are UUIDs
export const V2_SANDBOX_ID_PREFIX = "sbx_";

// IDs of v0 snapshots are UUIDs, IDs of v2 images start with "img_"
export const V0_SNAPSHOT_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Pipedream stops an action after about 300 seconds. On v2, the maximum leaves time to
// delete a sandbox that did not start.
export const DEFAULT_WAIT_SECONDS = 60;
export const MAX_WAIT_SECONDS = 240;

// How much longer than v2 the client waits, to get v2's reason why a sandbox did not start
export const WAIT_MARGIN_SECONDS = 15;

// How long a request may take that finds or deletes a sandbox after the wait
export const CLEANUP_SECONDS = 10;

// v0 stops an idle sandbox after 15 minutes by default, v2 needs to be told
export const DEFAULT_AUTO_STOP_MINUTES = 15;

// v2 always ends a sandbox after a set time (300 seconds by default). This is the maximum.
export const MAX_LIFETIME_SECONDS = 24 * 60 * 60;

// The label in which the v0 SDK keeps the language that Run Code uses
export const LANGUAGE_LABEL = "code-toolbox-language";

// The data fields of a v0 sandbox. The SDK's object also holds its API clients.
export const V0_SANDBOX_FIELDS = [
  "id",
  "name",
  "organizationId",
  "snapshot",
  "user",
  "env",
  "labels",
  "public",
  "target",
  "cpu",
  "gpu",
  "memory",
  "disk",
  "state",
  "errorReason",
  "recoverable",
  "backupState",
  "backupCreatedAt",
  "autoStopInterval",
  "autoArchiveInterval",
  "autoDeleteInterval",
  "volumes",
  "buildInfo",
  "createdAt",
  "updatedAt",
  "networkBlockAll",
  "networkAllowList",
];
