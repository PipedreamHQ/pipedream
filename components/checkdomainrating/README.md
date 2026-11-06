# Overview

Checking how strong a domain is, one site at a time, is slow when you have a list. The CheckDomainRating.com API gives any domain a rating from 0 to 100, for up to 100 domains in one request. The rating is an independent 0 to 100 logarithmic rating based on the number and authority of unique linking domains, computed from our own web-scale link index, refreshed monthly.

With Pipedream you can:

- Rate every new lead's website as it arrives in your CRM, and send the best ones to sales first.
- Check a list of guest post or partner sites from a spreadsheet and write the rating back next to each one.
- Fetch the newest monthly data file when it is released, if you have a monthly plan or a yearly data licence.

# Getting Started

1. Create a free account at [checkdomainrating.com](https://checkdomainrating.com) and open your account page.
2. Create an API key. It starts with `cdr_` and is shown only once, so copy it straight away.
3. In Pipedream, connect the CheckDomainRating.com app and paste the key.

A free key can make 25 requests a day (counted in UTC), with up to 100 domains in each. The monthly plan removes the daily limit and adds the newest data file. The yearly data licence adds every monthly file.

# Troubleshooting

- **401 unauthenticated**: the key is missing or wrong. Create a new key on your account page and reconnect the app.
- **429 daily_limit_reached**: a free key has used its 25 requests for the day. It resets at midnight UTC.
- **403 subscription_inactive**: **List Data Downloads** needs a monthly plan or a yearly data licence.
- **422 too_many_domains**: send 100 domains or fewer in one request.
- A `rating` of `null` means the domain is not in the current month's data. A `domain` of `null` means the input could not be read as a domain.
