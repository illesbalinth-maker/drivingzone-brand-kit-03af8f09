# Interaktív vélemények – értékelés írása és jóváhagyása

A Vélemények oldal kap egy űrlapot, ahol bárki (bejelentkezés nélkül) csillagos értékelést és szöveges véleményt hagyhat. A beérkező vélemények nem jelennek meg azonnal: az admin panelben jóváhagyás után kerülnek ki a Vélemények oldalra és a főoldalra.

## Látogatói oldal

- A `/velemenyek` (és `/ro/velemenyek`) oldal alján új „Írj véleményt” űrlap:
  - Név
  - Életkor / megjegyzés (opcionális)
  - Csillagos értékelés 1–5 (kattintható csillagok)
  - Vélemény szövege
- Beküldés után köszönő üzenet: „Köszönjük! A véleményed jóváhagyás után jelenik meg.”
- A meglévő vélemény-kártyák megjelenése és a design nem változik.

## Megjelenítés

- A Vélemények oldalon a CMS-ben szerkesztett vélemények után a jóváhagyott, beküldött vélemények is megjelennek – ugyanabban a kártyastílusban.
- A főoldalon a legfrissebb jóváhagyott vélemények is beszámítanak a kiemeltek közé (a jelenlegi 3 kártyás blokk kereten belül).
- Nyelv: minden beküldött vélemény mindkét nyelvi verzióban látszik (a látogatók saját szövegét nem fordítjuk).

## Admin panel

- Új menüpont: **„Beérkezett vélemények”**.
- Lista a beküldött véleményekről: név, dátum, csillagok, szöveg, állapot (Új / Jóváhagyott / Elutasított).
- Műveletek soronként: **Jóváhagyás**, **Elutasítás**, **Törlés**, valamint „Megjelenjen a főoldalon” kapcsoló.
- Szűrés állapot szerint, alapértelmezés: a jóváhagyásra váró vélemények elöl.
- A meglévő „Vélemények” szerkesztő (kézzel felvitt vélemények) változatlanul megmarad.

## Visszaélés elleni védelem

- Kötelező mezők és hosszkorlátok (név max. 80, szöveg max. 1000 karakter).
- Rejtett „csapda” mező a robotok kiszűrésére.
- IP alapú korlátozás: azonos beküldőtől néhány percenként legfeljebb egy vélemény.
- Semmilyen beküldött tartalom nem jelenik meg jóváhagyás előtt.

## Technikai részletek

- Új tábla: `public.review_submissions` (`name`, `age`, `text`, `rating`, `status` enum: `pending`/`approved`/`rejected`, `show_on_home`, `locale`, `submitter_hash`, időbélyegek). GRANT + RLS: `anon`/`authenticated` **nem** olvashat és nem írhat közvetlenül; minden művelet szerveroldalon, service role kulccsal történik – ez illeszkedik a projekt jelenlegi (ADMIN_EMAILS + service role) modelljéhez.
- Új `src/lib/reviews.functions.ts`:
  - `submitReview` – nyilvános `createServerFn`, zod validációval, rate limittel, `status: 'pending'` beszúrással.
  - `listApprovedReviews` – nyilvános olvasás (csak biztonságos mezők), TanStack Query kulcs: `["approved-reviews"]`, a route loaderében `ensureQueryData`-val előtöltve.
  - `listReviewSubmissions`, `setReviewStatus`, `deleteReviewSubmission` – `requireAdmin` middleware mögött.
- `src/pages/velemenyek.tsx`: űrlap komponens (`src/components/ReviewForm.tsx`) + jóváhagyott vélemények összefűzése a CMS-listával; `src/pages/index.tsx` főoldali blokk ugyanígy bővül.
- Admin: új `src/routes/admin.velemenyek-beerkezett.tsx` oldal és bejegyzés az admin oldalsávban (`ADMIN_PAGES` mellé külön, nem CMS-dokumentum alapú blokként).
- Az űrlap feliratai a `src/i18n/translations.ts`-be kerülnek HU és RO nyelven, így nem lesz beégetett szöveg.
