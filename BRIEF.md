# Brief: Sora to Tsuchi (R1)

> Szkic. Uzupełnia go `/brief` razem z autorem (etap 1).

## Cel i odbiorca
-

## Metafora (jedno zdanie: „to ma się kojarzyć z…”)
-

## Zakres
- MVP (R1): strona główna, menu „18 aktów”, rzemieślnicy i pochodzenie (mapa regionów), rezerwacja z mapą miejsc 2D i salą 3D (wariant A: kamera „siada” na wybranym miejscu), finał rezerwacji jako gotowa wiadomość (e-mail/WhatsApp), pl + en.
- Później: R2 rezerwacje na żywo z blokadą miejsca i zadatkiem Stripe (test mode), R3 panel obsługi.
- Poza zakresem R1: baza danych, płatności, konta gości, panel.

## Treści
| Element | Status (jest / zastępnik demo) |
|---|---|

## Metryki sukcesu
- Lighthouse ≥ 95 (Performance, Accessibility, Best Practices, SEO)
- WCAG 2.1/2.2 AA
- Funkcje specyficzne dla projektu:

## Ryzyka i pytania otwarte
- Wydajność 3D na słabszych telefonach; dostępność sceny 3D (alternatywa 2D obowiązkowa).
- Spójność danych ze Stitcha (8 vs 10 miejsc, imię szefa kuchni, waluta, lokale Ginza/Manhattan).
- Licencje i źródło zdjęć (obrazy wygenerowane w Stitchu lub Pexels).

## Znane decyzje autora (2026-12-14)
- Element 3D: wariant A (sala 3D z wyborem miejsca), mapa 2D jako dostępna alternatywa.
- Ścieżka R idzie obok ścieżki B „Piec & Pomidor”.
- Strona: polski i angielski.
- Źródła: projekt Stitch 11259639847359479774; prototyp 13 ekranów (strona, menu, rzemieślnicy, rezerwacja z wyborem miejsca i płaskim podglądem „360°”).
