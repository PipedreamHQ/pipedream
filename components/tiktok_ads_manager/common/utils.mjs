// Smart+ create endpoints need a unique 64-bit integer string
export function generateRequestId() {
  return String((BigInt(Date.now()) * 1000000n) + BigInt(Math.floor(Math.random() * 1000000)));
}

// Wraps each value in an object, e.g. ["a"] -> [{ key: "a" }]; empty input is omitted
export function toList(values, key) {
  return values?.length
    ? values.map((value) => ({
      [key]: value,
    }))
    : undefined;
}
