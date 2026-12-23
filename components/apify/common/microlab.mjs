import { axios } from "@pipedream/platform";

// Micro-API Lab actors on Apify Store (pay-per-result, invalid inputs are free).
export const MICROLAB_ACTORS = {
  webPageToMarkdown: "dealerstealer~html-to-markdown",
  pdfToText: "dealerstealer~pdf-to-text-extractor",
  validateEmails: "dealerstealer~email-validator-mx-check",
  decodeVin: "dealerstealer~vin-report-specs-recalls-complaints-nhtsa",
};

export const toList = (value) => (Array.isArray(value)
  ? value
  : String(value ?? "").split(/[\n,]/))
  .map((s) => String(s).trim())
  .filter(Boolean);

/**
 * Runs an Actor synchronously and returns its dataset items.
 * https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post
 */
export async function runSync($, apify, actorId, input, timeoutSecs = 120) {
  const items = await axios($, {
    method: "POST",
    url: `https://api.apify.com/v2/acts/${actorId}/run-sync-get-dataset-items`,
    params: {
      timeout: timeoutSecs,
    },
    headers: {
      "Authorization": `Bearer ${apify.$auth.api_token}`,
      "Content-Type": "application/json",
    },
    data: input,
  });
  if (!Array.isArray(items)) {
    throw new Error(`Unexpected response from Apify: ${JSON.stringify(items).slice(0, 300)}`);
  }
  return items;
}
