# Virginia Care Network
Mobile-first public informational website and inquiry workflow, associated with Advanced MediAid LLC.

## Local testing
Use Node.js 22+ (no runtime package dependencies). Run `npm test` then `npm start`. Open http://localhost:3000. The form deliberately refuses real submissions until an approved secure intake endpoint is configured.

## Render deployment
1. Push this project (not the enclosing folder) to BhanuMittal/virginia-care-network, branch main. Do not put secret values in GitHub.
2. Create a Node web service from that repo, using the free plan for review/testing if appropriate. Build command: `npm install`. Start command: `npm start`. Health check: `/healthz`. Choose a region appropriate for Virginia. The free service may sleep and cold-start; use an approved hosting configuration for real inquiries.
3. Set `PUBLIC_ORIGIN` to the exact site HTTPS origin (no trailing slash) in Render environment variables. This enforces origin checking.
4. Before receiving real inquiries, review healthcare-related privacy requirements and the approved vendors / intake destination, retention and access controls with the agency. Set `INQUIRY_WEBHOOK_URL` to the approved HTTPS intake endpoint; optionally set `INQUIRY_WEBHOOK_TOKEN` if the endpoint requires a bearer token. Never commit either secret. No patient or clinical details are requested.
5. Configure the intake service to notify the authorized care team and, when an email address is supplied, send a short confirmation from the approved email account. If using an automation such as the existing Zapier workflow, create a separate website trigger and confirm sender, recipients and privacy suitability before activation. A successful webhook response is not proof the acknowledgement email was delivered.
6. Submit a synthetic test inquiry, confirm authorized receipt and acknowledgement, and verify that errors are shown when the endpoint is unavailable. Confirm the business phone number, email, brand identity, service coverage, and privacy notice before publishing ads or collecting real inquiries.

The private ChatGPT Sites review is separate from this Render-ready version; its form only demonstrates an inquiry. Official care transition information is linked to the Virginia DMAS waiver notice from the website.

## Lead confirmation example
Subject: We received your Virginia Care Network inquiry

Thank you for contacting Virginia Care Network. Our care team received your request and will follow up using the details you provided. If you have questions in the meantime, please reply to this email or call (804) 629-3897. Please do not email medical records or sensitive identification information.
