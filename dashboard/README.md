# Offskript back office

Pipeline and outreach dashboard for Offskript, built on SmoothUI's dashboard template (Next.js, React, Tailwind). It's separate from the website in the repo root and never ships with it.

## Run it

```bash
npm install
npm run dev -- -p 4330
```

Then open http://localhost:4330.

## What's in it

- **Overview:** KPIs, the sales funnel from prospect to won, follow-ups due, drinks vs skincare, and sequence health.
- **Pipeline:** every lead, with stage tabs, search, a vertical filter and row actions.
- **Outreach:** sequence stats, the outreach funnel, what goes out next, and sequence cards you can pause.
- **Profile, Settings and sign-in screens:** from the template. The sign-in screens are UI only; there's no real login.

## Data

Everything comes from `components/smoothui/dashboard-template/pipeline-data.ts`, and **all of it is sample data**: every brand, contact and number is made up. `IS_SAMPLE` drives the "Sample data" badges. The offer, the price ladder and the target customers are real, taken from `alignment/DECISIONS.md`.

Before real leads go in, swap that module for a real source (a CRM, Notion or a sheet) and add real auth. Don't deploy it publicly until then.

## Notes

- Brand theme (coral, ink, Figtree) lives at the end of `app/globals.css`.
- `npm run lint` flags issues inside SmoothUI's own components. They're upstream code, left as shipped; `next build` passes.
- Read `AGENTS.md` before changing Next.js code: this Next.js version differs from older docs.
