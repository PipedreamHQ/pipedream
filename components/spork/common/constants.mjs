export const VIEWPORT_PRESETS = [
  "desktop",
  "tablet",
  "mobile",
];

export const SCREENSHOT_TYPES = [
  "png",
  "jpeg",
  "webp",
];

export const PDF_FORMATS = [
  "A4",
  "Letter",
  "Legal",
];

export const BG_REMOVE_FORMATS = [
  "png",
  "webp",
  "jpeg",
];

export const IMAGE_FORMATS = [
  "webp",
  "png",
  "jpeg",
  "avif",
];

export const TRANSCRIBE_FORMATS = [
  "json",
  "text",
  "srt",
  "vtt",
];

export const IMAGE_MODELS = [
  {
    label: "FLUX.2 Klein 4B (2 credits)",
    value: "klein-4b",
  },
  {
    label: "FLUX.2 Klein 9B (10 credits)",
    value: "klein-9b",
  },
  {
    label: "FLUX.2 Dev (20 credits)",
    value: "dev",
  },
];

export const ASPECT_RATIOS = [
  "1:1",
  "16:9",
  "9:16",
  "4:3",
  "3:4",
  "3:2",
  "2:3",
  "4:5",
  "5:4",
  "21:9",
];

export const ESTIMATE_TOOLS = [
  "screenshot",
  "url_to_markdown",
  "url_to_json",
  "html_to_pdf",
  "bg_remove",
  "image_transform",
  "transcribe",
  "image_generate",
];
