# Overview

The Google Ads API lets you programmatically manage your Google Ads data and
campaigns. You can use the API to automate common tasks, such as:

- Creating and managing campaigns
- Adding and removing keywords
- Adjusting bids

You can also use the API to get information about your campaigns, such as:

- Campaign stats
- Keyword stats
- Ad performance

The Google Ads API is a powerful tool that lets you manage your Google Ads data
and campaigns programmatically. With the API, you can automate common tasks,
such as creating and managing campaigns, adding and removing keywords, and
adjusting bids. You can also use the API to get information about your
campaigns, such as campaign stats, keyword stats, and ad performance.

## Customizing API requests from within the Pipedream workflow builder

The Pipedream components call the Google Ads API directly at `https://googleads.googleapis.com`. You can do the same from a code step: send the connected account's OAuth access token as a bearer token. You don't need a developer token, because Google retired them on September 9, 2026.

```javascript
import { axios } from "@pipedream/platform";

export default defineComponent({
  props: {
    googleAds: {
      type: "app",
      app: "google_ads",
    },
  },
  async run({ $ }) {
    return axios($, {
      method: "post",
      url: "https://googleads.googleapis.com/v25/customers/1234567890/googleAds:search",
      headers: {
        "Authorization": `Bearer ${this.googleAds.$auth.oauth_access_token}`,
        // Only needed when you reach the customer through a manager account:
        // the manager account's ID, digits only.
        "login-customer-id": "9876543210",
      },
      data: {
        query: "SELECT campaign.id, campaign.name FROM campaign",
      },
    });
  },
});
```

To call a different endpoint, change `method`, `url` and `data` to match the [Google Ads API REST reference](https://developers.google.com/google-ads/api/rest/overview).

## Using Google Ads with the Connect API Proxy

The [Connect API Proxy](https://pipedream.com/docs/connect/api-proxy) can call the Google Ads API directly. Pipedream adds the account's `Authorization` header for you. To send `login-customer-id`, add the `x-pd-proxy-` prefix, as with any header you want forwarded upstream.

### Using the Pipedream SDK

```javascript
const resp = await client.proxy.post({
  externalUserId: process.env.EXTERNAL_USER_ID,
  accountId: process.env.ACCOUNT_ID,
  url: "https://googleads.googleapis.com/v25/customers/1234567890/googleAds:search",
  headers: {
    "x-pd-proxy-login-customer-id": "9876543210", // only when going through a manager account
  },
  body: {
    query: "SELECT campaign.id, campaign.name FROM campaign",
  },
});
```

### Using the Connect REST API

Base64url-encode the full Google Ads URL (for example `https://googleads.googleapis.com/v25/customers:listAccessibleCustomers`) and use it as `{url_safe_base64_encoded_url}`. Send the same HTTP method that the Google Ads endpoint expects.

```bash
curl -X GET "https://api.pipedream.com/v1/connect/{your_project_id}/proxy/{url_safe_base64_encoded_url}?external_user_id={external_user_id}&account_id={apn_xxxxxxx}" \
  -H "Authorization: Bearer {access_token}" \
  -H "x-pd-environment: {development | production}"
```
