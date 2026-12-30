/**
 * Shared helpers for the ONOMARK actions.
 */

/**
 * Wait for the given number of milliseconds.
 * @param {number} ms - Milliseconds to wait
 * @returns {Promise<void>} A promise that resolves after the wait
 */
export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
