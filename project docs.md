Remind Claude 
    Claude Docs - Free website check-up checklist 

Pages
[x] Home
[x] Services
[x] Projects
[x] Get Started (form sends to the Cloudflare worker at /api/contact)
[ ] Thank-you page: wording pass to match the site
[ ] About page
Go-live (Cloudflare)
[ ] Set up repo layout: wrangler.jsonc, src/worker.js, public/ (all site files)
[ ] Turn on Email Routing for ceaprojectdev.com and verify the destination inbox
[ ] Fill in the verified inbox in both places in wrangler.jsonc
[ ] Deploy the worker and connect the domain
[ ] Test the Get Started form end to end on the live site
Security
[ ] Add Cloudflare Turnstile to the Get Started form
Create a Turnstile widget in the Cloudflare dashboard (gives a site key and a secret key)
Add the Turnstile box to start.html above the Send button
Verify the Turnstile token in src/worker.js before sending the email; store the secret key as a Worker secret, never in the HTML
Keep the existing hidden "bot-field" honeypot as well
[ ] Do NOT put a human check in front of the whole site (blocks real visitors on VPNs and can interfere with Google)
[ ] Keep Cloudflare's standard protection on; use "Under Attack" mode only during an actual attack
[ ] If Bot Fight Mode is turned on, test the site while on a VPN
Later
[ ] Add screenshots to the Projects case studies (fix the img tag and alt quote first)
[ ] Add "Built with" for Word & Witness
[ ] Build the Sample Church Website demo
[ ] Add Christ Establishes All links once ChristEstablishesAll.com is ready