# 0002. Widok z miejsca: panoramy 360° z Blendera zamiast sali budowanej w three.js

- Status: accepted (autor, 2026-12-15: „wybieram A”, po próbce 2026-12-16: „podoba mi się, rób dalej”)
- Data: 2026-12-16
- Zastępuje część „Sala 3D” w [0001](0001-site-stack.md); reszta 0001 obowiązuje.

## Kontekst

Sala zbudowana z kodu w three.js (0001) nie przekonała autora: „modele 3D są brzydkie, ma być jak żywe”. Prostych brył z kodu nie da się w rozsądnym czasie doprowadzić do wyglądu zdjęcia, a gość chce przede wszystkim zobaczyć, co widać z danego krzesła. Obracanie się po sali nie jest tu najważniejsze. Portfolio nie zarabia, więc płatne generatory obrazów wchodzą w grę tylko tam, gdzie darmowy Blender sobie nie poradzi.

## Decyzja

- Sala powstaje w Blenderze (Cycles, materiały PBR, tekstury i modele CC0 z Poly Haven) ze skryptu `scene/build_scene.py`. Zasoby pobiera `scene/fetch_assets.py` i nie trafiają do gita, więc każdą zmianę można wyrenderować ponownie za darmo.
- Z każdego z 10 miejsc renderowana jest panorama equirectangular 4096×2048 (WebP, ok. 100–150 KB) do `public/panoramas/seat-NN.webp`.
- Szef to jedno zdjęcie z Higgsfield (Nano Banana 3, 2K, przezroczyste tło, 0,75 kredytu), ustawione w scenie jako płaszczyzna zwrócona do kamery.
- Na stronie panoramę pokazuje własna przeglądarka w czystym WebGL 1 (`src/scripts/panorama.ts`: jeden trójkąt, shader z mapowaniem equirect, przenikanie między miejscami, przeciąganie, kółko, strzałki). Ładuje się dopiero po kliknięciu. Bez WebGL zostaje statyczny render z miejsca 05.
- three.js wypada z zależności.

## Konsekwencje

- Wygląd jest fotograficzny: prawdziwe światło, cienie i materiały, a nie same bryły.
- Kod widoku waży kilka KB zamiast ok. 136 KB gzip, a każda panorama to jeden obraz ładowany na żądanie.
- Wyboru miejsca nie da się już kliknąć „w sali”; służą do tego mapa 2D i przyciski ←/→ przy widoku. Mapa i tak była głównym, dostępnym sposobem wyboru.
- Zmiana sali wymaga ponownego renderu (ok. 90 s na miejsce na M-serii z Metal). Skrypt jest deterministyczny i nie kosztuje nic.
- Szef jest płaski: z miejsc skrajnych jest obrócony do kamery, ale nie ma bryły. Przy kącie widzenia z lady jest to niewidoczne.

## Rozważane alternatywy

1. **Lepsza scena w three.js** (modele glTF, wypalone światło). Pozwala na swobodny ruch, ale wymaga dużo więcej pracy, a i tak daje gorsze światło niż Cycles. Do tego cięższa strona.
2. **Wygenerować całe widoki płatnym generatorem.** Każde miejsce wyglądałoby inaczej (brak spójnej sali), a każda poprawka kosztuje kredyty. Odpada przez zasadę oszczędności w portfolio.
3. **Gaussian splatting / skan prawdziwego wnętrza.** Nie ma prawdziwej restauracji do zeskanowania.

## Autorstwo

Scenę, renderer panoram i przeglądarkę pisze AI. Autor ocenia wygląd próbek i wybiera kierunek.
