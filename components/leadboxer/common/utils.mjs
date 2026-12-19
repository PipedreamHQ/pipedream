export function isNotFound(error) {
  return error?.response?.status === 404 || error?.status === 404;
}

export async function lookupOrNotFound(fn) {
  try {
    return {
      found: true,
      data: await fn(),
    };
  } catch (error) {
    if (isNotFound(error)) {
      return {
        found: false,
        data: null,
      };
    }
    throw error;
  }
}
