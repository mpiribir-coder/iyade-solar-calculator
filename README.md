# Iyade — US Solar & Roof ROI Calculator

Next.js 15 (App Router) + TypeScript + Tailwind CSS 3. 100% self-contained: no paid APIs, no database.
Pre-renders 61 static pages (home, 50 state pages, legal pages, sitemap, robots).

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Deploy to Vercel

1. Push this folder to a GitHub repo and import it in Vercel (framework: Next.js, no extra settings).
2. Add the environment variables from `.env.example` (see below).
3. Point `iyade.com` to the project in Vercel → Settings → Domains.

## Environment variables

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata and sitemap (default `https://iyade.com`) |
| `NEXT_PUBLIC_LEAD_ENDPOINT` | URL that receives quote-form submissions as a JSON `POST`. **If empty, the form runs in demo mode and sends nothing anywhere.** |

## Before you launch — checklist

- **Leads:** set `NEXT_PUBLIC_LEAD_ENDPOINT`, or paste your Modernise / Profitise / QuinStreet embed into the
  `CPL_AFFILIATE_WIDGET_SLOT` container in `components/LeadCaptureForm.tsx`.
- **Federal credit:** `FEDERAL_SOLAR_CREDIT_RATE` in `data/statesData.ts` is `0.30`. The 25D credit for
  homeowner-purchased systems ended for expenditures after Dec 31, 2025. Set it to `0` (or adjust the UI wording)
  unless you are modeling lease / PPA offers. Every page reads this single constant.
- **Legal pages:** the Privacy Policy, Terms of Use and TCPA consent text are templates. Have an attorney review them.
- **Email addresses:** create `support@iyade.com` and `privacy@iyade.com` (see `utils/site.ts`).
- **Data:** review `data/statesData.ts` once or twice a year (rates, state incentives, net metering).

## Project structure

```
app/                        pages (home, solar-calculator/[slug], legal pages, sitemap, robots)
components/                 SolarCalculator, LeadCaptureForm, FAQ, StateDirectory, header/footer
data/statesData.ts          50-state dataset + federal credit constant
utils/solarMath.ts          calculation engine (all assumptions are named constants)
utils/zipLookup.ts          ZIP → state lookup with graceful fallback
utils/copy.ts, utils/site.ts  shared copy and site constants
```
