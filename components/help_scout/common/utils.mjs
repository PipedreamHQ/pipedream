export const parseObject = (obj) => {
  if (!obj) return undefined;

  if (Array.isArray(obj)) {
    return obj.map((item) => {
      if (typeof item === "string") {
        try {
          return JSON.parse(item);
        } catch (e) {
          return item;
        }
      }
      return item;
    });
  }
  if (typeof obj === "string") {
    try {
      return JSON.parse(obj);
    } catch (e) {
      return obj;
    }
  }
  return obj;
};

export const cleanObject = (o) => {
  for (var k in o || {}) {
    if (typeof o[k] === "undefined") {
      delete o[k];
    }
  }
  return o;
};

// Reads the cursor from a v3 list response's `next` link; null on the last page
export const nextCursorFromLinks = (response) => {
  const href = response?._links?.next?.href;
  return href
    ? new URL(href).searchParams.get("cursor")
    : null;
};
