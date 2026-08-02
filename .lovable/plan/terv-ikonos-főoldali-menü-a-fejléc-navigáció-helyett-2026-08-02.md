# Terv: Ikonos főoldali menü a fejléc navigáció helyett

## Cél
A fejléc hagyományos szöveges navigációs menüjét eltávolítani, és helyette a főoldalon, a Szolgáltatások szekció fölött egy ikonokból álló, kattintható menüsávot megjeleníteni. Minden ikon egy-egy aloldalra visz.

## Változtatások összefoglalása
- A `Header` komponensben nem jelennek meg többé a `navLinks` alapján generált menüpontok (sem asztalon, sem mobilban).
- Új `IconMenu` komponens készül, amely fix főoldali menüpontokat jelenít meg ikon + címke párosként.
- Az ikonmenü bekerül a `HomePage` komponensbe, közvetlenül a Szolgáltatások szekció fölé.
- A menücímkék magyar és román nyelven is megjelennek a meglévő i18n rendszeren keresztül.

## Technikai lépések

1. **Fejléc leegyszerűsítése**
   - `src/components/Header.tsx`: eltávolítani a `navItems` leképezést a desktop `<nav>`-ből és a mobil lenyíló menüből. Megtartani a logót, az „Illés Autós Iskola" feliratot, a nyelvváltót és a „Jelentkezés" gombot.

2. **Ikonmenü komponens létrehozása**
   - Új fájl: `src/components/IconMenu.tsx`.
   - Fix menüpontok (10 db): Főoldal, Rólunk, Szolgáltatások, Oktatók, Autók, Sikereink, Vélemények, Vizsgatippek, TestePermis, GYIK, Kapcsolat.
   - Minden ponthoz egy-egy `lucide-react` ikon (pl. Home, Users, Car, GraduationCap, Trophy, Star, BookOpen, FileQuestion, HelpCircle, Phone).
   - Kattintásra a meglévő `CmsLink`/`Link` komponenssel navigál az adott útvonalra.
   - Reszponzív elrendezés: nagy képernyőn egyenletesen elosztott ikonok, kisebben vízszintes görgethető sor.

3. **Főoldal integráció**
   - `src/pages/index.tsx`: az ikonmenü beillesztése a HeroSlider után, közvetlenül a Szolgáltatások szekció fölé.
   - A meglévő szekciók és dizajn változatlan marad.

4. **Fordítások**
   - `src/i18n/translations.ts`: magyar és román címkék hozzáadása az ikonmenü ponthoz (pl. `iconMenu.home`, `iconMenu.services`, stb.).

5. **Ellenőrzés**
   - TypeScript typecheck futtatása.
   - Előnézeti screenshot készítése asztali és mobil nézetben az ikonmenü helyéről és működéséről.

## Dizájn irány
- Letisztult, kerek ikongombok brand színnel vagy szürke hátterekkel, alattuk rövid címke.
- Egységes a meglévő kártya-stílussal: `rounded-2xl`, enyhe emelkedés hoverre, szubtilis árnyék.
- Nem vonja el a figyelmet a hőscsapról, de egyértelműen látható a tartalom fölött.

## Érintett fájlok
- `src/components/Header.tsx`
- `src/components/IconMenu.tsx` (új)
- `src/pages/index.tsx`
- `src/i18n/translations.ts`
