import sys, pathlib
out = pathlib.Path(sys.argv[1])

HEAD = """<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Sora to Tsuchi: wariant {key} ({name})</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wght@0,300;0,400;1,300&family=Plus+Jakarta+Sans:wght@400;500;600&family=Shippori+Mincho:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="shared.css">
<style>{css}</style></head><body>
<header class="site-header"><div class="wrap">
  <a class="brand" href="#"><span class="seal" aria-hidden="true">印</span><span class="brand-name">Sora to Tsuchi</span></a>
  <nav class="nav" aria-label="Główna"><a href="#">Menu</a><a href="#">Ludzie i pochodzenie</a><a href="#">Rezerwacja</a></nav>
  <span class="lang"><b>PL</b> / EN</span>
</div></header>
<main>
"""

LOWER = """
<section class="section"><div class="wrap">
  <p class="label">Ta pora roku · 72 mikropory</p>
  <h2 class="h2">Trzy z osiemnastu dań tego wieczoru</h2>
  <div class="dishes">
    <article class="dish"><img src="img/otoro.webp" alt="Nigiri z otoro na ciemnym kamiennym talerzu, obok starte wasabi" loading="lazy"><p class="num">11</p><h3>Otoro, 12 dni dojrzewania</h3><p>Tłusty brzuch tuńczyka, świeże wasabi.</p></article>
    <article class="dish"><img src="img/uni.webp" alt="Jeżowiec uni z kawiorem na chrupiącym norii" loading="lazy"><p class="num">03</p><h3>Uni z Hokkaido</h3><p>Jeżowiec, kawior, prażone nori.</p></article>
    <article class="dish"><img src="img/dashi.webp" alt="Klarowny bulion dashi z rybą w czarnej misce" loading="lazy"><p class="num">07</p><h3>Kinki w dashi</h3><p>Ryba skalna, bulion z kombu, skórka yuzu.</p></article>
  </div>
  <p style="margin-top:40px"><a class="link" href="#">Całe menu, 18 dań</a></p>
</div></section>
<footer class="footer"><div class="wrap" style="display:flex;flex-wrap:wrap;gap:16px 40px;justify-content:space-between">
  <span>Sora to Tsuchi · Warszawa · wt–sob, 17:30 i 20:30</span>
  <span class="demo">Demo: fikcyjna restauracja</span>
</div></footer>
</main>
<div class="action-bar"><div><small>Najbliższa wolna tura</small><strong>czw., 20:30 · 3 miejsca</strong></div><a class="btn" href="#">Wybierz miejsce</a></div>
</body></html>
"""

V = {}

V['A'] = ("Kanji na ladzie", """
.hero { padding-top: 72px; overflow-x: clip; }
.hero-grid { display: grid; gap: 32px; }
.hero-media { position: relative; }
.hero-media img { width: 100%; aspect-ratio: 4/5; object-fit: cover; object-position: 62% 50%; }
.kanji { position: absolute; right: 4px; top: -28px; white-space: nowrap; writing-mode: vertical-rl; font: 500 120px/1 var(--mincho); color: var(--hinoki); mix-blend-mode: normal; text-shadow: 0 2px 24px rgb(18 19 20 / .6); letter-spacing: -.02em; }
.hero h1 { font: 300 40px/1.12 var(--serif); margin: 12px 0 16px; max-width: 14ch; }
.hero h1 em { font-style: italic; color: var(--hinoki); }
.sub { color: var(--paper-muted); margin: 0 0 32px; }
@media (min-width: 1024px) {
  .hero { padding-top: 120px; }
  .hero-grid { grid-template-columns: repeat(12, 1fr); align-items: end; min-height: calc(100vh - 160px); }
  .hero-copy { grid-column: 1 / span 5; padding-bottom: 64px; }
  .hero-media { grid-column: 6 / span 7; }
  .hero-media img { aspect-ratio: 16/11; }
  .kanji { right: auto; left: -64px; top: -48px; font-size: 176px; }
  .hero h1 { font-size: 72px; }
}
""", """
<section class="hero"><div class="wrap hero-grid">
  <div class="hero-copy">
    <p class="label">Omakase · Warszawa · 10 miejsc</p>
    <h1>Wybierz swoje miejsce <em>przy ladzie.</em></h1>
    <p class="sub">Dziesięć miejsc. Osiemnaście dań. Jeden szef kuchni.</p>
    <a class="btn" href="#">Wybierz miejsce</a>
  </div>
  <figure class="hero-media" style="margin:0">
    <img src="img/pov-center.webp" alt="Widok z miejsca przy jasnej drewnianej ladzie; szef kuchni pracuje w ciepłym świetle, reszta sali w półmroku">
    <span class="kanji" aria-hidden="true">空と土</span>
  </figure>
</div></section>
""")

V['B'] = ("Cisza przed sceną", """
.hero { min-height: 100svh; display: flex; flex-direction: column; justify-content: center; padding: 96px 0 120px; }
.hero > .wrap { width: 100%; }
.hero h1 { font: 300 32px/1.2 var(--serif); margin: 16px 0 12px; max-width: 18ch; }
.rule { width: 48px; height: 1px; background: var(--hinoki); margin: 24px 0; }
.sub { color: var(--paper-muted); margin: 0 0 28px; }
.reveal { margin: 0; }
.reveal img { width: 100%; height: 60vh; min-height: 320px; object-fit: cover; object-position: 60% 50%; }
.reveal figcaption { padding: 12px var(--margin); color: var(--stone); font-size: 13px; }
@media (min-width: 1024px) {
  .hero-inner { margin-left: calc(100% / 12 * 1); }
  .hero h1 { font-size: 48px; }
  .reveal img { height: 78vh; }
}
""", """
<section class="hero"><div class="wrap"><div class="hero-inner">
  <p class="label">Omakase · Warszawa</p>
  <h1>Wybierz swoje miejsce przy ladzie.</h1>
  <p class="sub">Dziesięć miejsc. Osiemnaście dań. Jeden szef kuchni.</p>
  <div class="rule" aria-hidden="true"></div>
  <a class="link" href="#">Zobacz wolne miejsca</a>
</div></div></section>
<figure class="reveal">
  <img src="img/pov-center.webp" alt="Widok z miejsca przy jasnej drewnianej ladzie; szef kuchni pracuje w ciepłym świetle, reszta sali w półmroku" loading="lazy">
  <figcaption>Miejsce 05, środek lady. Stąd widać deskę szefa i palenisko.</figcaption>
</figure>
""")

V['C'] = ("Reflektor na ladzie", """
.hero { position: relative; min-height: 100svh; display: flex; align-items: flex-end; overflow: hidden; }
.hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 64% 50%; }
.dim { position: absolute; inset: 0; background: radial-gradient(ellipse 55% 45% at 62% 52%, transparent 0%, rgb(18 19 20 / .55) 60%, rgb(18 19 20 / .92) 100%), linear-gradient(to top, rgb(18 19 20 / .97) 0%, rgb(18 19 20 / .8) 35%, transparent 65%); animation: lights 1.8s var(--curtain) .2s both; }
@keyframes lights { from { opacity: 1; background-color: rgb(18 19 20 / .85); } to { background-color: rgb(18 19 20 / 0); } }
.hero-copy { position: relative; width: 100%; padding-bottom: 128px; }
.hero h1 { font: 300 40px/1.12 var(--serif); margin: 12px 0 12px; max-width: 13ch; }
.sub { color: var(--paper); margin: 0 0 28px; }
.seat-tag { position: absolute; z-index: 1; top: 22%; right: var(--margin); display: flex; align-items: center; gap: 8px; font: 600 11px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--ink); background: var(--hinoki); padding: 8px 10px; border-radius: 2px; }
@media (min-width: 1024px) {
  .seat-tag { top: 44%; right: auto; left: 60%; }
  .hero-copy { padding-bottom: 96px; }
  .hero h1 { font-size: 80px; max-width: 12ch; }
}
""", """
<section class="hero">
  <img src="img/pov-center.webp" alt="Widok z miejsca przy jasnej drewnianej ladzie; szef kuchni pracuje w ciepłym świetle, reszta sali w półmroku">
  <div class="dim" aria-hidden="true"></div>
  <span class="seat-tag">Twój widok · miejsce 05</span>
  <div class="wrap hero-copy">
    <p class="label" style="color:var(--paper-muted)">Omakase · Warszawa · 10 miejsc</p>
    <h1>Wybierz swoje miejsce przy ladzie.</h1>
    <p class="sub">Dziesięć miejsc. Osiemnaście dań. Jeden szef kuchni.</p>
    <a class="btn" href="#">Wybierz miejsce</a>
  </div>
</section>
""")

V['D'] = ("Reflektor i kanji (A + C)", V['C'][1].replace(".seat-tag {", ".seat-tag { display: none;") + """
.kanji { position: absolute; z-index: 1; right: var(--margin); top: 88px; writing-mode: vertical-rl; white-space: nowrap; font: 500 96px/1 var(--mincho); color: var(--hinoki); opacity: .92; animation: kanji-in 1.2s var(--enter) 1.1s both; }
@keyframes kanji-in { from { opacity: 0; transform: translateY(-16px); } to { opacity: .92; transform: none; } }
@media (min-width: 1024px) { .kanji { right: calc(var(--margin) + 24px); top: 120px; font-size: 168px; } }
""", V['C'][2].replace('<span class="seat-tag">Twój widok · miejsce 05</span>', '<span class="kanji" aria-hidden="true">空と土</span>'))

for k, (name, css, hero) in V.items():
    (out / f"variant-{k.lower()}.html").write_text(HEAD.format(key=k, name=name, css=css) + hero + LOWER)
    print("wrote", k)
