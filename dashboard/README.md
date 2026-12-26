# Offskript back office

Pipeline dashboard for Offskript. It reads the **Tilt State Pipeline** Google Sheet and never writes back. The sheet stays the source of truth; the growth agent keeps adding leads there.

This app is separate from the marketing site in the repo root. Deploy it as its own Vercel project with **Root Directory** `dashboard`. Do not point the existing `off-skript-site` project at this folder.

## Run it locally

```bash
cd dashboard
cp .env.example .env.local
# Demo without Google credentials:
#   PIPELINE_USE_FIXTURE=1
npm install
npm run dev -- -p 4330
```

Then open http://localhost:4330.

Without credentials and without fixture mode, the screens load a clear **not connected** state.

## What it shows

- **Overview:** open pipeline value, booked and paid revenue from Wins, leads by stage, leads by channel, next steps, latest weekly targets.
- **Pipeline:** every lead, filterable by stage and channel. Read-only.
- **Weekly:** targets vs actuals by channel, plus channel status from the Channels tab.

Column positions are not hardcoded. The app reads the header row at runtime and matches names such as `Value ($)` and `Booked ($)`.

## Connect the real sheet

1. In [Google Cloud Console](https://console.cloud.google.com/), create or pick a project.
2. Enable the **Google Sheets API**.
3. Create a **service account**. Create a JSON key and copy `client_email` and `private_key`.
4. Open the [Tilt State Pipeline sheet](https://docs.google.com/spreadsheets/d/1uUsH_j1kRpP1anSZJYMe5JiaHC3G-Te-Pnn4cBlFRUg) and share it with the service account email as **Viewer**.
5. Set the env vars below.

Keep the private key on one line in Vercel, with `\n` for line breaks. The app turns those back into a real key.

## Env vars

| Name | Required | Purpose |
|---|---|---|
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | for live data | Service account email |
| `GOOGLE_PRIVATE_KEY` | for live data | Service account private key |
| `PIPELINE_SHEET_ID` | for live data | `1uUsH_j1kRpP1anSZJYMe5JiaHC3G-Te-Pnn4cBlFRUg` |
| `PIPELINE_USE_FIXTURE` | no | `1` to demo with made-up rows shaped like the real tabs |
| `DASHBOARD_USER` | no | Basic-auth username. Defaults to `offskript` |
| `DASHBOARD_PASSWORD` | yes on Vercel | Shared password. Production refuses to serve the dashboard if this is empty |

Never commit `.env.local` or a service-account JSON file.

## Protect the dashboard

The template sign-in screens were UI only. This app uses HTTP basic auth in `proxy.ts`.

- Locally, if `DASHBOARD_PASSWORD` is empty, the dashboard stays open so you can demo fixtures.
- On Vercel (`NODE_ENV=production` or `VERCEL=1`), a missing password returns 503 and no pipeline data.
- Sign out hits `/logout`, which returns 401 so the browser drops the basic-auth prompt.

Client names and deal values are private. Do not deploy this app without `DASHBOARD_PASSWORD`.

## Deploy on Vercel

1. Create a **new** Vercel project for the dashboard. Leave the marketing site on `off-skript-site`.
2. Set **Root Directory** to `dashboard`.
3. Framework: Next.js. Build command `npm run build`.
4. Add the env vars above for Production and Preview.
5. Deploy. Optional: attach a subdomain such as `admin.offskript.studio`. Do not replace `offskript.studio`.

Sheet reads are cached for about 60 seconds.

## Notes

- Brand theme (coral, ink, Figtree) lives at the end of `app/globals.css`.
- `npm run lint` checks the Offskript screens and pipeline code. SmoothUI's vendor components are left as shipped.
- Profile and Settings are still template screens. They do not show pipeline numbers.
