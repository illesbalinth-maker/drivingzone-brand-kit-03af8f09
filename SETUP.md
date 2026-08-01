# Driving Zone — beállítás

A weboldal a `src/content/default-content.ts` fájlba épített tartalommal
azonnal működik, backend nélkül is. A vizuális szerkesztő (`/admin`) akkor
kapcsol be, ha a Supabase környezeti változók be vannak állítva.

## 1. Környezeti változók

Kliens oldal (build-time, publikus):

```
VITE_SUPABASE_URL=https://<projekt>.supabase.co
VITE_SUPABASE_PUBLIC_KEY=<publishable / anon kulcs>
```

Szerver oldal (runtime, titkos — soha ne kerüljön a kliensbe):

```
SUPABASE_URL=https://<projekt>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service role kulcs>
ADMIN_EMAILS=email1@pelda.hu,email2@pelda.hu
```

Megjegyzés: ha a `SUPABASE_URL` / publikus kulcs nincs külön megadva a
szerveren, az alkalmazás a `VITE_` változatokat használja. A publikus kulcs
`VITE_SUPABASE_PUBLIC_KEY`, `VITE_SUPABASE_PUBLISHABLE_KEY` és
`VITE_SUPABASE_ANON_KEY` néven is megadható.

`ADMIN_EMAILS` határozza meg, ki menthet tartalmat. Csak ezek a fiókok
tudnak írni, a jogosultságot mindig a szerver ellenőrzi, a service role
kulcs kizárólag szerveroldalon fut.

Vercelen mindegyiket a Project Settings → Environment Variables alatt kell
felvenni.

## 2. Adatbázis

Futtasd le a `supabase/schema.sql` fájlt a Supabase SQL szerkesztőjében.
Ez létrehozza a `site_content` táblát (publikus olvasás, írás csak
service role kulccsal) és a publikus `media` tárolót.

## 3. Szerkesztő fiók

A Supabase Authentication → Users menüben hozz létre egy e-mail+jelszó
fiókot, és vedd fel ugyanazt az e-mail címet az `ADMIN_EMAILS` listába.
Belépés: `/auth`, szerkesztő: `/admin`.

## 4. A szerkesztő használata

- Bal oldalon oldalanként (Főoldal, Rólunk, Szolgáltatások, Kapcsolat…)
  választhatsz, jobb oldalon élő előnézet látszik.
- Minden módosítás azonnal megjelenik az előnézetben (mentés előtt is).
- Képeknél feltölthetsz újat, vagy választhatsz a korábban feltöltött
  képekből a képtárból.
- Listáknál (szolgáltatások, oktatók, galéria, GYIK…) új elem adható,
  törölhető, átrendezhető és elrejthető.
- A „Módosítások mentése” gomb menti a teljes oldalt a Supabase-be.
