import {
  createReadStream, createWriteStream,
} from "node:fs";
import { unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  Readable, Transform,
} from "node:stream";
import { pipeline } from "node:stream/promises";
import { randomUUID } from "node:crypto";
import { ConfigurationError } from "@pipedream/platform";
import { assertSafeQueryValue } from "@pipedream/servicenow/common/utils.mjs";
import app from "../servicenow_service_account.app.mjs";
import {
  DESCRIPTION_REWRITES,
  DOCUMENTATION_LINK,
} from "./constants.mjs";

export const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024;

const GOOGLE_STORAGE_HOSTS = new Set([
  "storage.googleapis.com",
]);
const AWS_STORAGE_HOST_PATTERN = /^(?:s3(?:[.-][a-z0-9-]+)?|[a-z0-9.-]+\.s3(?:[.-][a-z0-9-]+)?)\.amazonaws\.com$/;

function scalar(value) {
  return value && typeof value === "object"
    ? value.value ?? value.display_value ?? value.sys_id
    : value;
}

function cartItem(node) {
  if (!node || typeof node !== "object" || Array.isArray(node)) {
    return null;
  }
  const cartItemId = scalar(node.cart_item_id ?? node.cartItemId ?? node.sys_id);
  if (!cartItemId) {
    return null;
  }
  return {
    cartItemId: String(cartItemId),
    catalogItemId: String(scalar(node.catalog_item_id ?? node.item_id ?? node.cat_item) ?? ""),
  };
}

export function catalogCartItems(payload) {
  const collections = Array.isArray(payload)
    ? [
      payload,
    ]
    : [
      payload?.items,
      payload?.cart_items,
      payload?.cartItems,
      ...(Array.isArray(payload?.result)
        ? [
          payload.result,
        ]
        : [
          payload?.result?.items,
          payload?.result?.cart_items,
          payload?.result?.cartItems,
        ]),
    ];
  return collections
    .filter(Array.isArray)
    .flatMap((items) => items.map(cartItem).filter(Boolean));
}

export function enrichedResponse(response, cartItemId) {
  const body = response && typeof response === "object" && !Array.isArray(response)
    ? response
    : {
      result: response,
    };
  return {
    ...body,
    cart_item_id: cartItemId,
  };
}

export function validateTransferUrl(value) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new ConfigurationError("File Source must be a valid HTTPS attachment-transfer URL.");
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  const isGoogleStorage = GOOGLE_STORAGE_HOSTS.has(host) || host.endsWith(".storage.googleapis.com");
  const isAwsStorage = AWS_STORAGE_HOST_PATTERN.test(host);
  const hasSignature = [
    "X-Goog-Signature",
    "X-Amz-Signature",
    "Signature",
  ].some((key) => parsed.searchParams.has(key));
  if (
    parsed.protocol !== "https:"
    || parsed.username
    || parsed.password
    || parsed.port
    || (!isGoogleStorage && !isAwsStorage)
    || !hasSignature
    || parsed.pathname === "/"
  ) {
    throw new ConfigurationError("File Source is not an approved Sana signed-storage URL.");
  }
  return parsed.toString();
}

export async function spoolBoundedSource(stream, expectedSize) {
  const path = join(tmpdir(), `servicenow-attachment-${randomUUID()}`);
  let size = 0;
  const enforceLimit = new Transform({
    transform(chunk, encoding, callback) {
      size += Buffer.byteLength(chunk, encoding);
      if (size > MAX_ATTACHMENT_BYTES || size > expectedSize) {
        callback(new ConfigurationError("File Source returned more bytes than expected."));
        return;
      }
      callback(null, chunk);
    },
  });
  try {
    await pipeline(stream, enforceLimit, createWriteStream(path, {
      flags: "wx",
    }));
    if (size !== expectedSize) {
      throw new ConfigurationError("File Source returned an incomplete file.");
    }
  } catch (error) {
    await unlink(path).catch(() => {});
    throw error;
  }
  return {
    cleanup: () => unlink(path).catch(() => {}),
    stream: createReadStream(path),
  };
}

export async function openSource(source, fetcher = fetch) {
  try {
    const result = await fetcher(validateTransferUrl(source), {
      redirect: "error",
    });
    if (result?.stream) {
      return result;
    }
    if (!result?.ok || !result.body) {
      throw new Error("Attachment source returned an unsuccessful response.");
    }
    const contentLength = result.headers.get("content-length");
    return {
      stream: Readable.fromWeb(result.body),
      metadata: {
        contentType: result.headers.get("content-type") ?? undefined,
        size: contentLength == null
          ? undefined
          : Number(contentLength),
      },
    };
  } catch {
    throw new ConfigurationError("Sana file transfer could not be fetched.");
  }
}

export function normalizeContentType(value) {
  return String(value ?? "").split(";", 1)[0].trim().toLowerCase();
}

function repointProps(props) {
  return Object.fromEntries(
    Object.entries(props).map(([
      name,
      prop,
    ]) => {
      if (prop?.type === "app") {
        return [
          name,
          app,
        ];
      }
      if (prop?.propDefinition) {
        const [
          , ...definition
        ] = prop.propDefinition;
        return [
          name,
          {
            ...prop,
            propDefinition: [
              app,
              ...definition,
            ],
          },
        ];
      }
      return [
        name,
        prop,
      ];
    }),
  );
}

function withNote(description, note) {
  if (!note) {
    return description;
  }
  const linkStart = description.indexOf(DOCUMENTATION_LINK);
  return linkStart === -1
    ? `${description} ${note}`
    : `${description.slice(0, linkStart)} ${note}${description.slice(linkStart)}`;
}

function rewriteDescription(description) {
  return DESCRIPTION_REWRITES.reduce(
    (text, [
      from,
      to,
    ]) => text.split(from).join(to),
    description,
  );
}

function withRewrittenDescriptions(props) {
  return Object.fromEntries(
    Object.entries(props).map(([
      name,
      prop,
    ]) => [
      name,
      typeof prop?.description === "string"
        ? {
          ...prop,
          description: rewriteDescription(prop.description),
        }
        : prop,
    ]),
  );
}

function withPropDescriptions(props, propDescriptions) {
  return Object.fromEntries(
    Object.entries(props).map(([
      name,
      prop,
    ]) => [
      name,
      propDescriptions[name]
        ? {
          ...prop,
          description: propDescriptions[name],
        }
        : prop,
    ]),
  );
}

export function wrapAction(action, {
  key, version, description: descriptionOverride, example, note, propDescriptions = {},
}) {
  const description = withNote(
    withNote(descriptionOverride ?? rewriteDescription(action.description), note),
    example && `Example: ${example}`,
  );
  return {
    ...action,
    key,
    version,
    ai: "optimized",
    description,
    props: withPropDescriptions(
      withRewrittenDescriptions(repointProps(action.props)),
      propDescriptions,
    ),
  };
}

export function referenceId(value) {
  if (value && typeof value === "object") {
    return String(value.value ?? "").trim();
  }
  return String(value ?? "").trim();
}

export function groupByReference(rows, referenceField) {
  const groups = new Map();
  for (const row of rows) {
    const parentId = referenceId(row[referenceField]);
    if (!groups.has(parentId)) {
      groups.set(parentId, []);
    }
    groups.get(parentId).push(row);
  }
  return groups;
}

export function buildIdListQuery(field, ids) {
  for (const id of ids) {
    assertSafeQueryValue(id, "sys_id");
  }
  return `${field}IN${ids.join(",")}`;
}

export function withSysId(fields) {
  return fields.includes("sys_id")
    ? fields
    : [
      ...fields,
      "sys_id",
    ];
}

export function attachChildren(parents, {
  requestedFields, childrenByParent, childKey,
}) {
  const keepSysId = requestedFields.includes("sys_id");
  return parents.map(({
    sys_id: parentId, ...fields
  }) => ({
    ...(keepSysId && {
      sys_id: parentId,
    }),
    ...fields,
    [childKey]: childrenByParent.get(parentId) ?? [],
  }));
}

export function asRows(response) {
  return Array.isArray(response)
    ? response
    : [];
}
