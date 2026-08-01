/**
 * New Supabase API keys (`sb_publishable_…`, `sb_secret_…`) are opaque strings,
 * not JWTs. PostgREST rejects them when sent as `Authorization: Bearer`, so we
 * send them only through the `apikey` header.
 */
export function supabaseFetch(apiKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    if (apiKey.startsWith("sb_") && headers.get("Authorization") === `Bearer ${apiKey}`) {
      headers.delete("Authorization");
    }
    headers.set("apikey", apiKey);
    return fetch(input, { ...init, headers });
  };
}
