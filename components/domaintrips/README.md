# Overview

DomainTrips runs live domain, DNS, email, network, security and website checks through one API. With these actions you can look up WHOIS records and DNS records, grade a server's SSL setup and a site's security headers, check SPF, DKIM and DMARC, look up IP addresses, check DNS blocklists, follow redirects, detect a site's technologies and take screenshots, all inside your Pipedream workflows.

# Example Use Cases

- **Expiry and DNS checks**: run a daily WHOIS and DNS lookup on your domains and post a Slack message when an expiry date gets close or a record changes.
- **Website audits**: grade the SSL setup and security headers of every new customer site and save the findings to a spreadsheet.
- **Lead enrichment**: when a new signup arrives, detect the tech stack of their website and add it to your CRM.

# Getting Started

1. Create a free account at [domaintrips.com](https://domaintrips.com). Every account starts with free credits.
2. Open **Dashboard → API Keys** and create a key.
3. In Pipedream, connect your DomainTrips account and paste the key.

Each call uses DomainTrips credits, and only a successful call is charged. Every answer includes `credits.charged` and `credits.remaining`. Plans and prices: [domaintrips.com/pricing](https://domaintrips.com/pricing).

DomainTrips also offers domain and website monitoring with webhook alerts through its API.

# Troubleshooting

- **401 Invalid or inactive API key**: check the key in your connected account, or create a new one in the DomainTrips dashboard.
- **402**: the account has run out of credits. Add credits or change plans on the pricing page.
- **429**: too many calls at once. Wait a moment and try again.
