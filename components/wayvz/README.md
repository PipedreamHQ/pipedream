# Overview

WAYVZ is a global SMS API with direct carrier routes. With the WAYVZ API on Pipedream you can send transactional and marketing SMS from any workflow, look up the delivery status of a message, and receive signed delivery reports as soon as each message reaches a final status.

Keys starting with `sk_test_` are free sandbox keys: every endpoint works as in live, but messages are never delivered or charged. Use a key starting with `sk_live_` to send real messages.

# Example Use Cases

- **Order and shipping updates**: when an order is created or shipped in your store, send the customer an SMS with the order number and tracking link.

- **Alerts for on-call staff**: when a monitor reports an outage, text the on-call team so they can act at once.

- **Delivery tracking**: set the Delivery Webhook URL of Send SMS to the endpoint of the New Delivery Report source, then update your CRM or retry on another channel when a message is not delivered.

# Getting Started

1. Create an account at [api.wayvzgroup.com/signup](https://api.wayvzgroup.com/signup).
2. Copy your API key from the dashboard.
3. Connect your WAYVZ account in Pipedream and paste the key.

See the [API reference](https://api.wayvzgroup.com/docs) for every field.
