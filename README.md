# Sora to Tsuchi

A website for a fictional omakase restaurant in Warsaw where guests book a specific seat at a ten-seat hinoki counter. They pick the seat on an accessible 2D seat map, or open a 3D model of the room (three.js) and see the counter from that seat before booking.

Part of the portfolio series "From a business card site to SaaS". The brand, people, prices and reviews are fictional. This is a demo, not a real restaurant.

> Status: R1 built and tested locally; not deployed yet. The planned address is https://sora-to-tsuchi.lukaszzychal.dev.

## What it does

- Four pages in Polish and English: home, the 18-course menu, people and origins, reservation.
- Reservation: date (open days only, computed in the browser), seating, party of 1–4, a 2D seat map and an optional 3D room. All three share one store, so a seat picked in 3D is selected on the map and in the summary.
- Seat rules: a party sits together; a click on a seat at the end of the counter slides the block inwards; taken seats are refused with a reason. Each part of the counter has a description of what you see from it (grill, rice, chef, fish case, tea).
- The 3D room is built in code (no external models), loads only on request (about 136 KB gzip), renders only while something moves, respects `prefers-reduced-motion` and falls back to a photo without WebGL.
- No backend in R1: the booking ends as a ready message (copy or open in an e-mail app). Live availability and a Stripe test-mode deposit come in R2.

## Stack

Astro and TypeScript (static output), plain three.js for the 3D room, a pure TypeScript booking module (`src/domain/`) tested with Vitest. The reasoning is in `docs/adr/0001-site-stack.md`.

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

Code: MIT, see `LICENSE`. Font subset: Shippori Mincho, SIL Open Font License (`public/fonts/OFL-shippori-mincho.txt`).
