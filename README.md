# MediFlow Dashboard

Clinical healthcare analytics and AWS data engineering pipeline observability web application. MediFlow reads pre-aggregated static JSON files produced by an AWS Lakehouse pipeline (`Synthea -> S3 Raw -> AWS Glue -> S3 Curated -> Amazon Athena -> S3 JSON`) directly over HTTPS with zero backend servers, zero login, and zero client-side credentials.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server on port 3000:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000`. By default, the app loads the 24-month synthetic mock JSON files from `/public/data/` via `VITE_DATA_BASE_URL=/data/`.

## Production Build

```bash
npm run build
```

Production source maps are disabled (`build.sourcemap: false` in `vite.config.ts`), and `index.html` enforces a strict Content-Security-Policy meta tag. The static output is written to `dist/`.

## Pointing at a Real S3 / HTTPS Data URL

All JSON requests go through a single typed module (`src/services/dataClient.ts`) using `VITE_DATA_BASE_URL`. To switch from local mock files to your S3 bucket or CloudFront distribution:

1. Create a `.env` file (or configure build-time environment variables in your CI/hosting provider):
   ```bash
   VITE_DATA_BASE_URL="https://your-bucket-or-cloudfront-domain.example.com/curated/json/"
   ```
2. Ensure the remote S3/CloudFront endpoint serves the following 9 JSON files with CORS enabled for your dashboard origin:
   - `kpis.json`
   - `admissions_monthly.json`
   - `encounters_by_class.json`
   - `top_diagnoses.json`
   - `claims_monthly.json`
   - `claims_by_payer.json`
   - `patients_demographics.json`
   - `top_conditions.json`
   - `pipeline_status.json`
3. Rebuild the static bundle (`npm run build`).

## Synthetic Data Notice

All data included in `/public/data/` is synthetic Synthea-style healthcare data and contains no Protected Health Information (PHI).
