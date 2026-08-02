import type { Locale } from "./content-types";

/** Path prefix used for the Romanian version of every page. */
export const RO_PREFIX = "/ro";

/** Reads the language out of a pathname (`/ro/...` → "ro"). */
export function localeFromPath(pathname: string): Locale {
  return pathname === RO_PREFIX || pathname.startsWith(`${RO_PREFIX}/`) ? "ro" : "hu";
}

/** Removes the language prefix, returning the plain Hungarian path. */
export function stripLocale(pathname: string): string {
  if (pathname === RO_PREFIX) return "/";
  if (pathname.startsWith(`${RO_PREFIX}/`)) return pathname.slice(RO_PREFIX.length) || "/";
  return pathname || "/";
}

/**
 * Builds the URL of an internal path in a given language. Hungarian keeps the
 * plain path, Romanian gets the `/ro` prefix. Hashes are preserved.
 */
export function localizedPath(path: string, locale: Locale): string {
  const [rawPath, hash] = (path || "/").split("#");
  const base = stripLocale(rawPath || "/");
  const prefixed = locale === "ro" ? (base === "/" ? RO_PREFIX : `${RO_PREFIX}${base}`) : base;
  return hash ? `${prefixed}#${hash}` : prefixed;
}
