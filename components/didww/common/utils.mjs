export const DEFAULT_PAGE_SIZE = 50;

// SMS trunk configuration types that handle inbound SMS (`allow_in`).
// Only `http_out` is outbound-only.
export const INBOUND_SMS_TRUNK_TYPES = [
  "http_in",
  "sms_to_email",
  "smpp_esme",
  "smpp_smsc",
];

// Trunk configuration attributes that hold credentials.
const SECRET_CONFIGURATION_KEYS = [
  "auth_password",
  "incoming_auth_password",
  "password",
];

/**
 * Returns the resources of a given type from a JSON:API `included` array.
 */
export function getIncluded(response, type) {
  return (response?.included ?? []).filter((item) => item.type === type);
}

/**
 * Flattens a JSON:API resource into `{ id, type, ...attributes }`.
 */
export function flatten(resource) {
  if (!resource) {
    return resource;
  }
  return {
    id: resource.id,
    type: resource.type,
    ...resource.attributes,
  };
}

/**
 * Flattens a Voice IN or SMS trunk and masks the credentials in its
 * configuration (SIP digest and generated SIP registration passwords,
 * generated SMPP / HTTP OUT passwords).
 */
export function flattenTrunk(resource) {
  const trunk = flatten(resource);
  const attributes = trunk?.configuration?.attributes;
  if (attributes) {
    for (const key of SECRET_CONFIGURATION_KEYS) {
      if (attributes[key]) {
        attributes[key] = "********";
      }
    }
  }
  return trunk;
}

/**
 * Iterates over every resource of a paginated JSON:API collection.
 * `fn` is called with `{ params }` and must return the response body.
 */
export async function *paginate({
  fn, params = {}, max, pageSize = DEFAULT_PAGE_SIZE,
}) {
  let pageNumber = 1;
  let count = 0;
  while (true) {
    const { data = [] } = await fn({
      params: {
        ...params,
        "page[number]": pageNumber,
        "page[size]": pageSize,
      },
    });
    for (const item of data) {
      yield item;
      if (max && ++count >= max) {
        return;
      }
    }
    if (data.length < pageSize) {
      return;
    }
    pageNumber++;
  }
}

/**
 * Parses a webhook body that may be an object, JSON text or form-encoded text.
 */
export function parseBody(body) {
  if (body && typeof body === "object") {
    return body;
  }
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return Object.fromEntries(new URLSearchParams(body));
    }
  }
  return {};
}
