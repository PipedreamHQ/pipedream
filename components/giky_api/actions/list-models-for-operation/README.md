# Overview

[Giky API](https://gikyapi.com/) publishes price and capability metadata for media models. This action reads the public catalog for a single image or video operation.

# Example Use Cases

- Build a shortlist for a creative review before enabling a downstream generation step.
- Keep each published price row and condition intact when comparing candidate models.

# Getting Started

Select a supported operation. The optional maximum limits the result to 1–50 models and defaults to 20. The action returns an array of available models with slugs, names, currencies and the matching price rows. Empty results are valid. It makes one anonymous catalog request and starts no generation.

# Troubleshooting

If the action reports HTTP 403, check whether your workflow can reach the public catalog. On HTTP 429 wait before running it again. Price rows may differ by billing unit, resolution, duration and input-image fees. Consult the [API documentation](https://gikyapi.com/docs/) for the current contract.
