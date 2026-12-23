# EmailValidly for Pipedream

[EmailValidly](https://www.emailvalidly.com/) checks one email address per action. Create a labelled key in your EmailValidly workspace and save it in the Pipedream app connection as a secret named `api_key`. Do not put it in a step input.

Map the address from a form submission and give each event a stable unique ID, such as `signup_019284`. An event ID identifies one address and one verification mode. Repeat the same inputs after a timeout. A new ID can consume another check. Deep checks require an eligible plan.

Branch on `status`. Route `invalid` to a correction step and `unknown` to later review. Keep `risky` and `likely_valid` distinct from `valid`. A check does not establish consent. Pipedream can retain the address and result in run history. Only process authorized data.

[API, response fields and retry rules](https://www.emailvalidly.com/email-verification-api)
