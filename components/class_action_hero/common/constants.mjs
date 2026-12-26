export default {
  BASE_URL: "https://api.classactionhero.app",
  PROOF_OPTIONS: [
    {
      value: "none",
      label: "None - no proof required",
    },
    {
      value: "notice_id_only",
      label: "Notice ID only",
    },
    {
      value: "tiered",
      label: "Tiered - proof level varies by claim",
    },
    {
      value: "required",
      label: "Required - documentation required",
    },
    {
      value: "automatic",
      label: "Automatic - payment sent without a claim",
    },
    {
      value: "unknown",
      label: "Unknown",
    },
  ],
  SORT_OPTIONS: [
    {
      value: "deadline",
      label: "Deadline - soonest first",
    },
    {
      value: "-deadline",
      label: "Deadline - latest first",
    },
    {
      value: "fund",
      label: "Fund - largest first",
    },
    {
      value: "-fund",
      label: "Fund - smallest first",
    },
    {
      value: "name",
      label: "Name - A to Z",
    },
  ],
};
