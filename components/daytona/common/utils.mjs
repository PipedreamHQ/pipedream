import { ConfigurationError } from "@pipedream/platform";
import {
  DEFAULT_AUTO_STOP_MINUTES,
  DEFAULT_WAIT_SECONDS,
  LANGUAGE_LABEL,
  MAX_LIFETIME_SECONDS,
  MAX_WAIT_SECONDS,
  V0_SANDBOX_FIELDS,
  V0_SNAPSHOT_ID,
  V2_SANDBOX_ID_PREFIX,
} from "./constants.mjs";

export const parseObject = (object) => {
  if (!object) return undefined;

  if (Array.isArray(object)) {
    return object.map(parseObject);
  }
  if (typeof object === "string") {
    try {
      return JSON.parse(object);
    } catch (error) {
      return object;
    }
  }
  if (typeof object === "object") {
    return Object.fromEntries(
      Object.entries(object).map(([
        key,
        value,
      ]) => [
        key,
        parseObject(value),
      ]),
    );
  }
  return object;
};

/**
 * Parses an object whose values must stay strings, such as environment
 * variables: `parseObject` would turn `"8080"` into a number.
 *
 * @param {Object|string} [object] - The object, or its JSON string
 * @returns {Object|undefined} The object with string values, or undefined if it is empty
 */
export const parseStringMap = (object) => {
  const entries = Object.entries((typeof object === "string" && object
    ? JSON.parse(object)
    : object) || {});
  if (!entries.length) return undefined;

  return Object.fromEntries(
    entries.map(([
      key,
      value,
    ]) => [
      key,
      typeof value === "object"
        ? JSON.stringify(value)
        : String(value),
    ]),
  );
};

export const isV2SandboxId = (sandboxId) => sandboxId.startsWith(V2_SANDBOX_ID_PREFIX);

export const isDaytonaCloud = (apiUrl) => !apiUrl
  || /^https:\/\/([\w-]+\.)*daytona\.(io|com)(\/|$)/.test(apiUrl);

/**
 * Turns a `timeout` prop into the seconds to wait on v2, within the maximum.
 *
 * @param {number} [timeout] - Timeout in seconds (0 means the maximum)
 * @param {number} [defaultSeconds=DEFAULT_WAIT_SECONDS] - Used without a timeout
 * @returns {number} Seconds to wait
 */
export const toWaitSeconds = (timeout, defaultSeconds = DEFAULT_WAIT_SECONDS) =>
  Math.min((timeout ?? defaultSeconds) || MAX_WAIT_SECONDS, MAX_WAIT_SECONDS);

/**
 * Collects one page of an iterable.
 *
 * @param {AsyncIterable|Array} iterable - The items
 * @param {number} page - Page number (1-indexed)
 * @param {number} limit - Results per page
 * @param {Function} [isIncluded] - Returns false for items to leave out
 * @returns {Promise<Array>} The items of that page
 */
export const takePage = async (iterable, page, limit, isIncluded = () => true) => {
  const start = (page - 1) * limit;
  const items = [];
  let index = 0;
  for await (const item of iterable) {
    if (!isIncluded(item)) continue;
    if (index++ < start) continue;
    items.push(item);
    if (items.length >= limit) break;
  }
  return items;
};

/**
 * Returns the data of an SDK sandbox object, without the API clients it holds.
 *
 * @param {Sandbox} sandbox - A sandbox from the v0 or v2 SDK
 * @returns {Object} Plain sandbox data
 */
export const toSandboxData = (sandbox) => {
  if (isV2SandboxId(sandbox.id)) {
    return {
      id: sandbox.id,
      ...sandbox.toJSON(),
    };
  }
  return Object.fromEntries(
    V0_SANDBOX_FIELDS
      .filter((field) => sandbox[field] !== undefined)
      .map((field) => [
        field,
        sandbox[field],
      ]),
  );
};

/**
 * Maps the props of Create Sandbox to the options of a v2 create.
 *
 * @param {Object} props - The props of Create Sandbox
 * @returns {CreateSandboxOptions} Options for the v2 SDK
 */
export const toV2SandboxOptions = (props) => {
  const unsupported = [
    props.autoArchiveInterval != null && "Auto Archive Interval",
    props.autoDeleteInterval > 0 && "Auto Delete Interval above 0",
    props.public && "Public",
  ].filter(Boolean);
  if (unsupported.length) {
    throw new ConfigurationError(`Daytona v2 has no equivalent for: ${unsupported.join(", ")}. Clear these props, or set API Version to \`v0\`.`);
  }
  if (V0_SNAPSHOT_ID.test(props.snapshotId)) {
    throw new ConfigurationError("This is the ID of a v0 snapshot, and v2 can't start one yet. Use an image that was pulled or built on v2: **List Snapshots** with API Version `v2` shows them.");
  }

  // As on v0: stop an idle sandbox and keep its disk, or delete it if it is ephemeral
  const ephemeral = Boolean(props.ephemeral) || props.autoDeleteInterval === 0;
  const action = ephemeral
    ? "delete"
    : "stop";
  const autoStopMinutes = props.autoStopInterval ?? DEFAULT_AUTO_STOP_MINUTES;
  const allowCidrs = props.networkAllowList?.split(",")
    .map((cidr) => cidr.trim())
    .filter(Boolean);

  return {
    name: props.name,
    persistent: !ephemeral,
    lifecyclePolicy: {
      timeoutSeconds: MAX_LIFETIME_SECONDS,
      onTimeout: action,
      ...(autoStopMinutes > 0
        ? {
          idleExpirySeconds: autoStopMinutes * 60,
          onIdleTimeout: action,
        }
        : {
          idleExpirySeconds: -1,
        }),
    },
    resources: {
      cpu: props.cpu,
      memoryMib: props.memory && props.memory * 1024,
      diskMib: props.disk && props.disk * 1024,
    },
    env: parseStringMap(props.envVars),
    labels: {
      ...parseStringMap(props.labels),
      ...(props.language && {
        [LANGUAGE_LABEL]: props.language,
      }),
    },
    // An allow list has no effect on v2 unless everything else is blocked
    networkPolicy: (props.networkBlockAll || allowCidrs?.length)
      ? {
        blockAll: true,
        allowCidrs,
      }
      : undefined,
    user: props.user,
    volumes: parseObject(props.volumes),
  };
};
