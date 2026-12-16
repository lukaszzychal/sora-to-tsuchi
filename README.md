# Sora to Tsuchi

A website for a fictional omakase restaurant in Warsaw where guests book a specific seat at a ten-seat hinoki counter. They pick the seat on an accessible 2D seat map and can open a 360° view from that exact seat, rendered in Blender, before booking.

Part of the portfolio series "From a business card site to SaaS". The brand, people, prices and reviews are fictional. This is a demo, not a real restaurant.

> Live demo: https://sora-to-tsuchi.lukaszzychal.dev (not indexed by search engines).

## What it does

- Four pages in Polish and English: home, the 18-course menu, people and origins, reservation.
- Reservation: date (open days only, computed in the browser), seating, party of 1–4, a 2D seat map and an optional 360° view from the chosen seat. They share one store, so switching seats in the view updates the map and the summary.
- Seat rules: a party sits together; a click on a seat at the end of the counter slides the block inwards; taken seats are refused with a reason. Each part of the counter has a description of what you see from it (grill, rice, chef, fish case, tea).
- The 360° seat view loads only on request (about 2 KB of script plus one 70–90 KB panorama), draws only when something changes, works with drag, wheel and arrow keys, respects `prefers-reduced-motion` and falls back to a still render without WebGL.
- No backend in R1: the booking ends as a ready message the guest can copy. Live availability and a Stripe test-mode deposit come in R2.

## Stack

Astro and TypeScript (static output), a pure TypeScript booking module (`src/domain/`) tested with Vitest, and a small WebGL viewer (`src/scripts/panorama.ts`, no 3D library). The room is a Blender scene built from a script (`scene/build_scene.py`, Cycles, CC0 assets from Poly Haven fetched by `scene/fetch_assets.py`), rendered to one equirectangular panorama per seat. The reasoning is in `docs/adr/`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321
make lint          # astro check
make test          # build, unit tests, build checks
```

## Quality

Measured locally on the production build (Lighthouse mobile): performance 98–100, accessibility 100, best practices 100 on every page. SEO scores lower on purpose: the demo is `noindex`. Security headers (CSP without inline scripts, HSTS, `nosniff`) are in `public/_headers`.

The visual design started as a Google Stitch prototype; the code and the photos (AI-generated) were made with help from AI tools.

## License

Code: MIT, see `LICENSE`. Font subset: Shippori Mincho, SIL Open Font License (`public/fonts/OFL-shippori-mincho.txt`). Textures and models in the seat panoramas: Poly Haven, CC0.
