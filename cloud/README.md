# Packwell cloud app

The Cloudflare Worker serves the Packwell frontend and syncs a signed-in user's packing list to D1. The frontend includes the daily outfit editor, searchable reuse of clothing from past fits, and home-screen icons.

Run `npm ci` and `npm test` with Node 22 or later.

The [Unit tests check](../.github/workflows/test.yml) runs these commands on
every pull request when opened, reopened, or updated with new commits.
It uses no deployment secrets and does not deploy the app.

For your own deployment, create a D1 database, set its ID in `wrangler.jsonc`, and apply `schema.sql`. Configure a Cloudflare Access application and its allow policy for the Worker. Set the Worker secrets `TEAM_DOMAIN`, `POLICY_AUD`, and `OWNER_EMAIL` from that configuration. The Worker verifies the Access token and owner's email before serving the app or its sync endpoint. Run `npm run deploy` after configuring Wrangler.

The original standalone GitHub Pages build lives in the repository root. The synced app is built from this directory.

## Packwell production

Every push or merge to `main` runs [Deploy Packwell](../.github/workflows/deploy.yml).
GitHub Actions installs the locked dependencies, runs the tests, then deploys
the `app` Worker only if they pass. No local deploy is needed. To retry, use
Actions → Deploy Packwell → Run workflow on `main`.

Repository Actions secrets supply `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`
(scoped to deploying this Worker), and `D1_DATABASE_ID` for the existing
`packlist-data` database. The workflow fills the placeholder only on the runner.
Worker secrets stay in Cloudflare. Database migrations are a separate operation.

## Local design preview

Run `npm run dev` from `cloud/` and open [the illustrated trip](http://127.0.0.1:5197/?outfits).
Use [a trip without outfits](http://127.0.0.1:5197/) or [first-time setup](http://127.0.0.1:5197/?empty)
to try the empty states. Each preview saves changes in tab-local session storage.
The preview has no cloud sync. Destination search and forecasts still use Open-Meteo.

Styles update in place. Other public asset changes reload the page unless a trip form
or dialog is open. In that case, finish editing and refresh manually.
