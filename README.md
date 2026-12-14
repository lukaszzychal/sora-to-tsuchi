# Sora to Tsuchi

A website for a fictional omakase restaurant in Tokyo where guests book a specific seat at a ten-seat hinoki counter. They pick the seat on an accessible 2D seat map, or step into a 3D model of the room (three.js) and see the counter from that seat before booking.

Part of the portfolio series "From a business card site to SaaS". The brand, people and data are fictional. This is a demo, not a real restaurant.

> Status: in progress (stage R1). Live demo will be at https://sora-to-tsuchi.lukaszzychal.dev.

## Scope of R1

- Home, the 18-course omakase menu, artisans and ingredient origins, reservation.
- Seat choice shared by the 2D seat map, the 3D room and the booking form.
- The 3D scene loads only on request, respects `prefers-reduced-motion` and falls back to a photo without WebGL.
- Polish and English versions.
- No database or payments yet; the booking ends as a ready-to-send message. Live availability and a Stripe test-mode deposit come in R2.

## Stack

Astro and TypeScript (static output), a three.js island for the 3D room, seat availability as a pure module tested with Vitest. Decisions are recorded in `docs/adr/`.

## Run locally

```bash
npm install
npm run dev
```

## Quality targets

Lighthouse 95+ on mobile, WCAG 2.2 AA, security headers A+. Reports go to `docs/audit/`.

The visual design started as a Google Stitch prototype and was built with help from AI coding tools.

## License

MIT, see `LICENSE`.
