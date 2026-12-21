import app from "../../kilohinta.app.mjs";

export default {
  key: "kilohinta-calculate-price-per-kilo",
  name: "Calculate Price Per Kilo",
  description:
    "Calculate EUR per kilogram (kilohinta) for a grocery offer, e.g. 6.00 EUR / 500 g = 12.00 EUR/kg. Live calculator: https://kahvitarjous.com/kahvin-kilohinta/",
  version: "0.0.1",
  type: "action",
  props: {
    app,
    price: {
      type: "string",
      label: "Shelf price (EUR)",
      description: "Pack shelf price in euros, e.g. 6.00",
    },
    grams: {
      type: "string",
      label: "Pack weight (grams)",
      description: "Pack weight in grams, e.g. 500",
    },
  },
  async run({ $ }) {
    const price = parseFloat(this.price);
    const grams = parseFloat(this.grams);
    if (!(price >= 0)) throw new Error("Price must not be negative.");
    if (!(grams > 0)) throw new Error("Weight in grams must be positive.");
    const pricePerKilo = Math.round((price / (grams / 1000)) * 100) / 100;
    $.export("$summary", `Kilohinta: ${pricePerKilo.toFixed(2)} EUR/kg`);
    return { price, grams, pricePerKilo, currency: "EUR" };
  },
};
