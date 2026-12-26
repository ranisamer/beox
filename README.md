# BEOX Global — Kera Coffee Vegan
English single-page UAE storefront preview. One 1 L bottle is AED 449; every group of three is AED 1,197, a product saving of AED 150. UAE delivery is AED 50 for one or two bottles and free for three or more. Final shipping and product pricing must be confirmed before sales open.

## Deploy and test
Import the repository into Vercel with the Other framework preset, no build command and the root directory set to the repository root. For local testing, run `python3 -m http.server 8000` and visit http://localhost:8000.

The cart supports add, quantity, remove, automatic bundle discounts, delivery calculation and local browser persistence. Checkout is intentionally disabled until stock and a secure payment/order-processing integration are available. No personal details or payments are requested. No lead submission is active; the previous endpoint now returns 410, and the original SQL schema is retained for potential future use. No stored lead data is altered. Do not use the browser cart as a trusted payment or order ledger: a future server must independently validate products, prices, tax, discounts, stock and shipping before creating orders.

Test the pure pricing logic with Node: `node -e "console.log(require('./script.js').calculateCart(3))"`. Manually verify add/remove, quantity, persistence, checkout availability and slider interaction on desktop and mobile before launch.

## Assets
Brand-supplied product photography and video. The comparison uses two fixed, full-height crops of the original brand-provided composite with a moving reveal mask (not independent customer photos); the full original is linked. Individual results vary. Review authorization, manufacturer claims, applicable labeling, product safety, tax, shipping and consumer terms before selling.
