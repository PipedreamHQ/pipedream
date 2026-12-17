import { ConfigurationError } from "@pipedream/platform";

function parseEmails(value) {
  const list = typeof value === "string"
    ? [
      value,
    ]
    : value ?? [];
  return list
    .flatMap((entry) => String(entry).split(/[\n,;]+/))
    .map((email) => email.trim())
    .filter((email) => email.length > 0);
}

function requireEmails(value, max) {
  const emails = parseEmails(value);
  if (!emails.length) {
    throw new ConfigurationError("Add at least one email address.");
  }
  if (emails.length > max) {
    throw new ConfigurationError(`You can send up to ${max.toLocaleString("en-US")} addresses per call.`);
  }
  return emails;
}

function flattenJob(job) {
  const {
    counts = {}, ...rest
  } = job;
  return {
    ...rest,
    valid: counts.valid ?? 0,
    invalid: counts.invalid ?? 0,
    accept_all: counts.accept_all ?? 0,
    unknown: counts.unknown ?? 0,
    disposable: counts.disposable ?? 0,
    role: counts.role ?? 0,
  };
}

export default {
  parseEmails,
  requireEmails,
  flattenJob,
};
