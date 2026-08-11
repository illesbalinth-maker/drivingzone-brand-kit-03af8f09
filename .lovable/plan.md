# Package versions: no downgrade recommended

## Current state (verified)

The app builds and serves fine right now: the dev server is running on Vite 8 with no errors, and the site returns HTTP 200. The only messages in the log are deprecation warnings, not failures.

The requested versions target a plain React 18 + Vite 5 + Tailwind 3 app. This project is a different stack:

- TanStack Start v1 + TanStack Router v1 (require React 19 and Vite 7/8)
- Tailwind CSS v4, configured in `src/styles.css` with `@theme` (no `tailwind.config.js`)
- Zod v4 used by the CMS and review/contact server functions
- Cloudflare Worker build via nitro

Applying the listed downgrade would break the router, server functions (CMS, reviews, applications) and all styling at once. So I do not recommend it.

## Proposed work instead

1. Clean up the three deprecation warnings by switching `createServerFn().inputValidator()` to `.validator()` in `src/lib/cms.functions.ts` and `src/lib/reviews.functions.ts`. Behavior unchanged.
2. Run a full production build to confirm nothing else is failing, and report the result.

Nothing in `package.json` changes.

## If you are seeing a real error

Send me the exact message (or where it appeared — preview, publish, or your own local machine) and I will diagnose that specific failure on the current stack instead.
