import { ConfigurationError } from "@pipedream/platform";
import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-colombia-tenders-search",
  name: "Colombia Tenders Search",
  description: "Search Colombian public procurement processes by keyword, category and/or department. The source publishes with a lag of about 4 days and every answer states its `data_as_of`; deadlines the source does not publish are returned as `null`, never invented. Charges 20 credits. [See the documentation](https://onomark.com/developers/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    onomark,
    keyword: {
      type: "string",
      label: "Keyword",
      description: "Keyword matched against title, description and contracting entity. At least one of keyword, category or region is required. Example: `salud`",
      optional: true,
    },
    category: {
      type: "string",
      label: "Category",
      description: "Plain-language category group. At least one of keyword, category or region is required. Example: `salud`",
      optional: true,
      options: [
        {
          label: "Ambiente",
          value: "ambiente",
        },
        {
          label: "Alimentos",
          value: "alimentos",
        },
        {
          label: "Educación",
          value: "educación",
        },
        {
          label: "Energía",
          value: "energía",
        },
        {
          label: "Equipos",
          value: "equipos",
        },
        {
          label: "Limpieza",
          value: "limpieza",
        },
        {
          label: "Muebles",
          value: "muebles",
        },
        {
          label: "Obras",
          value: "obras",
        },
        {
          label: "Oficina",
          value: "oficina",
        },
        {
          label: "Otros",
          value: "otros",
        },
        {
          label: "Profesionales",
          value: "profesionales",
        },
        {
          label: "Publicidad",
          value: "publicidad",
        },
        {
          label: "Salud",
          value: "salud",
        },
        {
          label: "Seguridad",
          value: "seguridad",
        },
        {
          label: "Sociales",
          value: "sociales",
        },
        {
          label: "Tecnología",
          value: "tecnología",
        },
        {
          label: "Transporte",
          value: "transporte",
        },
        {
          label: "Turismo",
          value: "turismo",
        },
      ],
    },
    region: {
      type: "string",
      label: "Region",
      description: "Department name as published. At least one of keyword, category or region is required. Example: `Antioquia`",
      optional: true,
    },
    limit: {
      propDefinition: [
        onomark,
        "limit",
      ],
      description: "Maximum processes to return (1-20). Example: `10`",
      min: 1,
      max: 20,
    },
  },
  async run({ $ }) {
    if (!this.keyword && !this.category && !this.region) {
      throw new ConfigurationError("Provide at least one filter: keyword, category or region.");
    }
    const data = {};
    if (this.keyword) {
      data.q = this.keyword;
    }
    if (this.category) {
      data.category = this.category;
    }
    if (this.region) {
      data.region = this.region;
    }
    data.limit = this.limit;
    const response = await this.onomark.searchCoTenders({
      $,
      data,
    });
    const count = response.data?.results?.length ?? response.data?.count ?? 0;
    $.export("$summary", `Successfully found ${count} Colombian public tender(s), data as of ${response.data?.data_as_of ?? "unknown"} — ${response.credits_charged} credits charged, balance ${response.balance_after}`);
    return response;
  },
};
