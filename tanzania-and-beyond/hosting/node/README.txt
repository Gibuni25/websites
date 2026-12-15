TANZANIA & BEYOND — NODE.JS EDITION

Requires Node.js 22.13 or newer (Node.js 26 LTS recommended; Node.js 24 supported), including the built-in node:sqlite module.
The React pages and server execute as JavaScript. No PHP or Cloudflare database is required.

DIRECTADMIN
1. Back up the current website. Create a Node.js application for the subdomain.
2. Set the application root to a NEW folder outside public_html, for example apps/tanzania-and-beyond.
3. Extract this package into that application root. app.cjs must be directly inside it.
4. Select production mode and Node.js 26 LTS (or a supported, patched Node.js 24 release). Set startup file to app.cjs.
5. Set PUBLIC_SITE_URL to your exact HTTPS origin, for example https://tanzaniaandbeyond.lodgebridge.com.
6. Set RATE_LIMIT_SECRET to a random secret of at least 32 characters.
7. Set STAFF_ADMIN_TOKEN to another random secret of 32–256 characters without spaces.
8. Start/restart the application. No npm install is needed for the compiled application.
9. Let DirectAdmin/Passenger route the domain to the application. Do not copy server files or the database into public_html. Preserve the hosting-generated Passenger configuration.
10. Enable SSL and verify the homepage, /about, /api/config, a test enquiry and /staff.

The data directory and SQLite database are created automatically on first start. Both SQL migrations run automatically once. Existing Cloudflare or PHP enquiry records are NOT imported automatically.
Use a single application process with a persistent local disk. Ask the host to enable node:sqlite if unavailable. This package does not require MySQL.

CONFIGURATION
WHATSAPP_BUSINESS_NUMBER: approved international number with country code.
RESEND_API_KEY, RESEND_FROM_EMAIL, RESERVATIONS_EMAIL: email delivery provider and team inbox.
PESAPAL_MODE, PESAPAL_CONSUMER_KEY, PESAPAL_CONSUMER_SECRET, PESAPAL_IPN_ID: payments. Test sandbox before enabling live payments.
See LAUNCH-GUIDE.md for Google measurement, reviews and other provider settings.
Automatic country detection needs a trusted geolocation service; manual language/currency selection remains available.
LANGUAGES: English, Spanish, French, German, Italian, Portuguese, Dutch, Arabic, Simplified Chinese, Japanese and Swahili are included locally. Upload the complete public/locales folder. No Weglot or translation subscription is required. Browser-language selection works without geolocation; country selection requires a securely supplied CF-IPCountry header and TRUST_GEOLOCATION_HEADER=true. Your host must prevent visitors from spoofing that header before enabling trust. Saved manual choices override country/browser detection. Arabic uses right-to-left layout.
The server uses the connection IP for throttling. Behind Passenger requests may share an IP, so have your host review trusted proxy configuration before paid traffic.

BACKUPS
Run node backup.mjs from the application root to create and verify a private snapshot in backups/. The application can remain running. BACKUP_DIRECTORY can select a different private directory. Existing backup files are never overwritten. Schedule this command daily in your hosting control panel later, and keep an additional copy off the server. Do not overwrite data when uploading a new release.

RESTORE TEST
Before relying on backups, test one in a separate staging folder. Stop the staging app, set DATABASE_PATH to a private copy of the verified backup and start the staging app. Confirm enquiries and staff access. Never test restoration over a live database.

CONFIGURATION CHECK
Run node check-configuration.mjs after setting hosting environment variables. It displays PASS/NEEDED labels without displaying secret values. It does not verify DNS, email delivery, business policies or scheduling. Required missing settings produce a non-zero exit code. No real credentials are included in this package.

LOCAL START
Set the above environment variables, then run: node app.cjs
PORT defaults to 3000. Hosting may assign PORT automatically.

ACCOMMODATION_EMAIL: optional dedicated camp reservations inbox. If unset, accommodation enquiries go to RESERVATIONS_EMAIL and are clearly labelled in the dashboard and alerts. Configure and test a separate inbox before claiming operational separation.
