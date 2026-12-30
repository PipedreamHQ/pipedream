# SignalRadar

SignalRadar unifies 35-day daily ATS hiring velocity (Workday, Greenhouse, Ashby, Lever), live SaaS `/pricing` diff detection, Google Ads activity, GTM tech pixels, public business contacts, and SEC Form D/8-K catalysts into a deterministic `0-100` `signalScore`, `triggers[]`, and `outreachHook`.

## Documentation

- Gateway Docs: https://openagentgateway.shop/
- OpenAPI 3.0.3: https://api.openagentgateway.shop/openapi/radar.openapi-3.0.3.json

## Actions

- **Get B2B Buying Signals**: Compute 5-engine buying signals for a domain (`GET /signals`).
- **Batch Get B2B Buying Signals**: Screen up to 5 domains in parallel (`POST /signals`).
- **Get ATS Hiring Velocity Trends**: Query 35-day ATS hiring velocity series (`GET /hiring-trends`).
- **Detect SaaS Pricing Changes**: Compare live `/pricing` pages against canonical baselines (`POST /pricing-changes`).
