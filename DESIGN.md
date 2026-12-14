# DESIGN

## Kierunek
- Metafora: [np. warsztat zegarmistrza z lat 70.]
- Referencje (ludzkie): [3–5 linków + co konkretnie z każdej; zrzuty w docs/references/]
- Jeden „odważny” element na stronę: [np. ogromna typografia w hero]

## Tokeny
- Kolory (3–5, z prawdziwego źródła):
- Typografia (nagłówki / tekst; skala, kontrast 4–6×; wiersz 60–75 znaków):
- Odstępy i siatka (asymetria, zmienny rytm sekcji):
- Zaokrąglenia (tylko wartości z tokenów):
- Ruch: jedna własna krzywa `cubic-bezier(...)`, skala czasów, jeden efekt-bohater, `prefers-reduced-motion`

## Zakazy (anty-AI-slop)
- Bez gradientów fiolet–niebieski i bez glassmorphism
- Bez wyśrodkowanego hero z hasłem + 2 przyciskami jako domyślnego układu
- Bez sekcji „3 karty z ikoną i krótkim tekstem”
- Bez Inter/Roboto/Poppins jako jedynego fontu
- Bez emoji w nagłówkach i przyciskach
- Bez prawdziwych marek i tekstów w obrazach (dozwolony tylko szyld własnej, fikcyjnej marki)
- Zaokrąglenia: tylko wartości z tokenów, nie wszystko „rounded-2xl”
- Bez sztucznych logotypów klientów, opinii i liczb (przykładowe treści oznaczone jako demo)
- Bez słów: bezproblemowy, rewolucyjny, odblokuj, przenieś na wyższy poziom, innowacyjny, kompleksowy, w dzisiejszym dynamicznym świecie

## Mobile-first (obowiązkowe)
- Projektuj i koduj od 360–390 px w górę; makiety i zrzuty najpierw mobilne, desktop jako rozszerzenie (Tailwind: style bazowe = mobile, warianty `sm:`/`md:`/`lg:`; bez `max-width` jako głównej strategii).
- Kolejność treści zgodna z mobilną: najważniejsze (co, gdzie, kiedy, jak się umówić) w pierwszym ekranie.
- Cele dotykowe ≥ 44 px (WCAG min. 24 px), stały pasek akcji (zadzwoń / napisz / umów) w zasięgu kciuka.
- Obrazy responsywne (`srcset`, `sizes`), mniejsze zasoby na mobile; Lighthouse i Core Web Vitals mierzone w trybie mobilnym.
- Test na prawdziwym telefonie (lub emulacji z throttlingiem) przed bramką 3.

## Proces decyzji (autor bez wyczucia estetycznego: „agent proponuje, autor wybiera”)
- Agent **nie pyta o gust**. Sam analizuje referencje (Awwwards, Land-book, CSS Nectar, Dribbble, Behance, siteInspire, Lapa.Ninja, Mobbin) i proponuje kierunek z uzasadnieniem.
- Autor wybiera spośród **min. 3 zrenderowanych wariantów** (mobilny + desktop). Opisy słowne to za mało.
- Ocenę estetyczną zastępują kryteria: kontrast, hierarchia, zakazy anty-slop, porównanie z referencjami, `/slop-audit`. Przy wahaniu wygrywa wariant z mniejszą liczbą elementów.
- Autor decyduje o sprawach strategicznych (metafora, marka, zakres, publikacja); detale (odcienie, kerning) dobiera agent i weryfikuje audytem.
- Agent zaznacza, co faktycznie obejrzał, a czego nie mógł (zablokowane domeny), i nie opisuje wyglądu stron, których nie widział.

## Narzędzia designu AI
Stitch (MCP) + `taste-design` / `stitch-loop` / `top-design` przez komendę `/stitch-site` (Portfolio360 `.claude/skills/stitch-site/`). Przy konflikcie z tym plikiem wygrywa ten plik (paleta, fonty, zakazy, mobile-first, dostępność).

## Dostępność (ma pierwszeństwo przed efektownością)
WCAG 2.1/2.2 AA: kontrast, fokus, klawiatura, alt, etykiety, `prefers-reduced-motion`.
