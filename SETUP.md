# Driving Zone — beállítás

A weboldal a `src/content/default-content.ts` fájlba épített tartalommal
azonnal működik, backend nélkül is. A vizuális szerkesztő (`/admin`) akkor
kapcsol be, ha a Supabase környezeti változók be vannak állítva.

## 1. Környezeti változók

Kliens oldal (build-time, publikus):

```
VITE_SUPABASE_URL=https://<projekt>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable / anon kulcs>
```

Szerver oldal (runtime, titkos — soha ne kerüljön a kliensbe):

```
SUPABASE_URL=https://<projekt>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<publishable / anon kulcs>
SUPABASE_SERVICE_ROLE_KEY=<service role kulcs>
ADMIN_EMAILS=email1@pelda.hu,email2@pelda.hu
```

`ADMIN_EMAILS` határozza meg, ki menthet tartalmat. Csak ezek a fiókok
tudnak írni, a jogosultságot mindig a szerver ellenőrzi.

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
