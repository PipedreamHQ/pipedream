import FormData from "form-data";
import { ConfigurationError, getFileStreamAndMetadata } from "@pipedream/platform";
import { saveFiles } from "./utils.mjs";
import convertapi from "../convertapi.app.mjs";

// Parameters that ConvertAPI accepts but that should not be shown as UI props:
// they are handled internally or are irrelevant to a Pipedream run.
const INTERNAL_PARAMS = new Set([
  "FileName",
  "StoreFile",
  "Timeout",
]);

// Turn a ConvertAPI parameter name (PascalCase, e.g. "ImageResolution") into a
// Pipedream prop key (camelCase, e.g. "imageResolution"). Deterministic, so the
// same key can be recomputed in run() to read the configured value.
const toPropKey = (name) => name.charAt(0).toLowerCase() + name.slice(1);

const isFileParam = (p) => p["x-ca-type"] === "File";
const isArrayParam = (p) => p.type === "array";

// Map a single ConvertAPI parameter schema to a Pipedream prop definition.
const buildProp = (name, p, required) => {
  const base = {
    label: p["x-ca-label"] || name,
    description: p.description || `The \`${name}\` parameter.`,
    optional: !required,
  };

  // File inputs: single -> file-ref string, array -> string[] of file refs.
  if (isFileParam(p)) {
    return isArrayParam(p)
      ? {
        ...base,
        type: "string[]",
        format: "file-ref",
      }
      : {
        ...base,
        type: "string",
        format: "file-ref",
      };
  }

  if (p["x-ca-type"] === "Bool") {
    const prop = {
      ...base,
      type: "boolean",
    };
    if (p.default !== undefined) {
      prop.default = p.default;
    }
    return prop;
  }

  if (p["x-ca-type"] === "Integer") {
    const prop = {
      ...base,
      type: "integer",
    };
    if (p.minimum !== undefined) {
      prop.min = p.minimum;
    }
    if (p.maximum !== undefined) {
      prop.max = p.maximum;
    }
    if (p.default !== undefined) {
      prop.default = p.default;
    }
    return prop;
  }

  // Enumerated value with labels -> string dropdown.
  if (p["x-ca-type"] === "Collection" && Array.isArray(p.enum)) {
    const values = p["x-ca-values"] || {};
    const prop = {
      ...base,
      type: "string",
      options: p.enum.map((value) => ({
        value,
        label: values[value] || value,
      })),
    };
    if (p.default !== undefined) {
      prop.default = p.default;
    }
    return prop;
  }

  // String, Color, Double and anything else -> string.
  const prop = {
    ...base,
    type: "string",
  };
  if (p.default !== undefined) {
    prop.default = String(p.default);
  }
  if (/password/i.test(name)) {
    prop.secret = true;
  }
  return prop;
};

// Order the props so the most important ones come first: required, then
// featured, then the rest, keeping each parameter's original schema order.
const tierOf = (name, p, required) => {
  if (required.has(name)) {
    return 0;
  }
  if (p["x-ca-featured"]) {
    return 1;
  }
  return 2;
};

/**
 * Build a Pipedream action whose parameter UI is loaded live from ConvertAPI,
 * so the action never needs rebuilding when a converter gains or changes a
 * parameter. The caller supplies only the identity and the converter pair.
 *
 * @param {object} config
 * @param {string} config.key - Pipedream component key (e.g. "convertapi-compress-pdf").
 * @param {string} config.name - Action display name.
 * @param {string} config.description - Action description (should link to docs).
 * @param {string} config.from - ConvertAPI source format (e.g. "pdf").
 * @param {string} config.to - ConvertAPI destination format (e.g. "compress").
 */
export function convertAction({
  key, name, description, from, to,
}) {
  return {
    key,
    name,
    description,
    version: "0.0.1",
    annotations: {
      destructiveHint: false,
      openWorldHint: true,
      readOnlyHint: false,
    },
    type: "action",
    ai: "optimized",
    props: {
      convertapi,
      syncDir: {
        type: "dir",
        accessMode: "read-write",
        sync: true,
      },
    },
    methods: {
      _from() {
        return from;
      },
      _to() {
        return to;
      },
    },
    async additionalProps() {
      const props = {};
      const schema = await this.convertapi.getConverterSchema({
        formatFrom: this._from(),
        formatTo: this._to(),
      });
      const properties = (schema && schema.properties) || {};
      const required = new Set((schema && schema.required) || []);

      Object.entries(properties)
        .filter(([
          name,
        ]) => !INTERNAL_PARAMS.has(name))
        .map(([
          propName,
          p,
        ], index) => ({
          propName,
          p,
          index,
          tier: tierOf(propName, p, required),
        }))
        .sort((a, b) => (a.tier - b.tier) || (a.index - b.index))
        .forEach(({
          propName, p,
        }) => {
          props[toPropKey(propName)] = buildProp(propName, p, required.has(propName));
        });

      return props;
    },
    async run({ $ }) {
      const formatFrom = this._from();
      const formatTo = this._to();

      const schema = await this.convertapi.getConverterSchema({
        $,
        formatFrom,
        formatTo,
      });
      const properties = (schema && schema.properties) || {};

      const data = new FormData();
      const appended = new Set();

      for (const [
        paramName,
        p,
      ] of Object.entries(properties)) {
        if (INTERNAL_PARAMS.has(paramName)) {
          continue;
        }
        const value = this[toPropKey(paramName)];
        if (value === undefined || value === null) {
          continue;
        }

        if (isFileParam(p)) {
          const refs = isArrayParam(p)
            ? (Array.isArray(value)
              ? value
              : [
                value,
              ])
            : [
              value,
            ];
          for (let i = 0; i < refs.length; i++) {
            const ref = refs[i];
            if (ref === undefined || ref === null || `${ref}`.trim() === "") {
              continue;
            }
            const {
              stream, metadata,
            } = await getFileStreamAndMetadata(ref);
            const field = isArrayParam(p)
              ? `${paramName}[${i}]`
              : paramName;
            data.append(field, stream, {
              filename: metadata.name,
              contentType: metadata.contentType,
              knownLength: metadata.size,
            });
            appended.add(paramName);
          }
          continue;
        }

        // Only an empty string means "not set". A whitespace value can be
        // meaningful (e.g. a tab or space Delimiter for CSV to Excel), so do not
        // trim before deciding to omit it.
        if (typeof value === "string" && value === "") {
          continue;
        }
        if (Array.isArray(value)) {
          if (!value.length) {
            continue;
          }
          value.forEach((item, i) => data.append(`${paramName}[${i}]`, `${item}`));
          appended.add(paramName);
          continue;
        }
        data.append(paramName, `${value}`);
        appended.add(paramName);
      }

      // Validate that every required parameter was supplied. ConvertAPI marks a
      // converter's mandatory inputs in the schema's `required` list. Some
      // converters (e.g. HTML to PDF) require no file and instead accept a `Url`,
      // so a blanket "at least one file" check would wrongly reject those.
      const missingRequired = ((schema && schema.required) || [])
        .filter((name) => !INTERNAL_PARAMS.has(name) && !appended.has(name));
      if (missingRequired.length) {
        throw new ConfigurationError(`Missing required input: ${missingRequired.join(", ")}. Provide a file (URL or /tmp path) or a value for each.`);
      }

      const { Files } = await this.convertapi.convertFileToFormat({
        $,
        data,
        maxBodyLength: Infinity,
        headers: data.getHeaders(),
        formatFrom,
        formatTo,
      });

      const filepaths = saveFiles(Files);

      $.export("$summary", `Successfully converted ${formatFrom} to ${formatTo}. Saved ${filepaths.length} file(s), first: \`${filepaths[0]}\`.`);
      return {
        filepaths,
      };
    },
  };
}
