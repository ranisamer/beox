# BEOX Global — Kera Coffee Vegan
English single-page pre-launch interest registration site. No sales, checkout or payments.

## Deploy
1. Create a private Supabase project and run `supabase/schema.sql` in its SQL editor.
2. Import this GitHub repository into a **Vercel** project, selecting the **Other** framework preset (no build command). Project root: repository root.
3. Set Vercel server-side environment variables `SUPABASE_URL` (project URL) and `SUPABASE_SERVICE_ROLE_KEY` (legacy service_role API key). Never commit these keys or place them in frontend code.
4. Deploy/redeploy. Verify `/api/reserve` returns `{"ready":true}`. Submit one synthetic test lead; confirm it appears in the Supabase Table Editor > reservations; delete it.
5. Review privacy notice and reservation terms with the actual business details, confirm brand/product claims and authorization to use media, configure bot protection/rate limiting (e.g. Vercel Firewall) and the relevant privacy/consent settings before running ads. Keep the database private. Supabase Table Editor provides owner-only access and CSV export.
6. Add analytics through your agreed tracking/consent setup. The frontend emits a `reservation_complete` dataLayer event after successful server acknowledgement, with no personal identifiers included. UTM fields are saved with the lead when present.

The root static page can also be previewed using GitHub Pages (Settings > Pages > main / root), but **registrations won't work there** because GitHub Pages cannot execute the API. The page disables the submission button if the API is unavailable. Do not drive paid traffic to that preview.

## Local preview
From the repository root, run `python3 -m http.server 8000` and visit http://localhost:8000. This is a static preview: reservations remain unavailable. To test the full stack, use Vercel CLI with your own configured environment.

## Assets
The brand supplied the product images and video. The comparison is labeled as a promotional visual, not verified customer evidence. The film retains its source language; the website UI and editorial content are English. No guaranteed results or 30-day money-back guarantee are advertised.
