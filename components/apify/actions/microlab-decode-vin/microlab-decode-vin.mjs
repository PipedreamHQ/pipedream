import apify from "../../apify.app.mjs";
import { ConfigurationError } from "@pipedream/platform";
import {
  MICROLAB_ACTORS, runSync, toList,
} from "../../common/microlab.mjs";

export default {
  key: "apify-microlab-decode-vin",
  name: "Decode VIN (Specs, Recalls, Complaints)",
  description: "Decodes 17-character vehicle VINs with official NHTSA data: year, make, model, trim, engine, plant, plus open safety recalls and owner complaints. Runs the [VIN Report actor](https://apify.com/dealerstealer/vin-report-specs-recalls-complaints-nhtsa) on Apify, about $0.005 per VIN. [See the documentation](https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    apify,
    vins: {
      type: "string[]",
      label: "VINs",
      description: "17-character VINs, e.g. `1HGCM82633A004352`.",
    },
  },
  async run({ $ }) {
    const vins = toList(this.vins).map((v) => v.toUpperCase());
    const bad = vins.filter((v) => !/^[A-HJ-NPR-Z0-9]{17}$/.test(v));
    if (!vins.length || bad.length) {
      throw new ConfigurationError(bad.length
        ? `Invalid VIN(s): ${bad.join(", ")}. A VIN has 17 characters and no I, O or Q.`
        : "Add at least one VIN.");
    }
    const items = await runSync($, this.apify, MICROLAB_ACTORS.decodeVin, {
      vins,
    });
    $.export("$summary", `Decoded ${items.length} VIN${items.length === 1
      ? ""
      : "s"}`);
    return items;
  },
};
