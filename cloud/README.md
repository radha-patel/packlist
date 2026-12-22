# Packwell cloud app

The Cloudflare Worker serves the Packwell frontend and syncs a signed-in user's packing list to D1. The frontend includes the daily outfit editor, searchable reuse of clothing from past fits, and home-screen icons.

Run `npm ci` and `npm test` with Node 22 or later.

For your own deployment, create a D1 database, set its ID in `wrangler.jsonc`, and apply `schema.sql`. Configure a Cloudflare Access application and its allow policy for the Worker. Set the Worker secrets `TEAM_DOMAIN`, `POLICY_AUD`, and `OWNER_EMAIL` from that configuration. The Worker verifies the Access token and owner's email before serving the app or its sync endpoint. Run `npm run deploy` after configuring Wrangler.

The original standalone GitHub Pages build lives in the repository root. The synced app is built from this directory.
