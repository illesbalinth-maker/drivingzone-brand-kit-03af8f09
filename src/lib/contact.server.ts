/**
 * Server-only helpers for contact / application form submissions.
 *
 * The `contact_submissions` table has no anon or authenticated policies, so
 * every read and write goes through the service role client on the server.
 */
import { adminServerClient } from "./supabase/clients.server";
import { submitterHash } from "./reviews.server";

export const CONTACT_STATUSES = ["new", "read"] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: ContactStatus;
  locale: string;
  created_at: string;
}

export interface ContactInput {
  name: string;
  email: string;
  phone: string;
  message: string;
  locale: string;
  /** Honeypot — must stay empty. */
  website: string;
}

const RATE_LIMIT_MINUTES = 2;

function clean(value: unknown, max: number): string {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function validateContact(input: ContactInput) {
  if (clean(input.website, 20).length > 0) throw new Error("Hibás beküldés.");

  const name = clean(input.name, 120);
  const email = clean(input.email, 160);
  const phone = clean(input.phone, 60);
  const message = String(input.message ?? "").trim().slice(0, 2000);
  const locale = input.locale === "ro" ? "ro" : "hu";

  if (name.length < 2) throw new Error("Kérjük, add meg a neved.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Az e-mail cím formátuma hibás.");
  }
  if (!email && !phone) throw new Error("Adj meg e-mail címet vagy telefonszámot.");

  return { name, email, phone, message, locale };
}

export async function insertContact(input: ContactInput) {
  const clean_ = validateContact(input);
  const db = adminServerClient();
  const hash = await submitterHash();

  const since = new Date(Date.now() - RATE_LIMIT_MINUTES * 60_000).toISOString();
  const { count } = await db
    .from("contact_submissions")
    .select("id", { count: "exact", head: true })
    .eq("submitter_hash", hash)
    .gte("created_at", since);

  if ((count ?? 0) > 0) {
    throw new Error("Nemrég már küldtél üzenetet. Kérjük, próbáld újra pár perc múlva.");
  }

  const { error } = await db
    .from("contact_submissions")
    .insert({ ...clean_, submitter_hash: hash, status: "new" });
  if (error) throw new Error(error.message);

  return { ok: true as const };
}

export async function listContacts(): Promise<ContactSubmission[]> {
  const db = adminServerClient();
  const { data, error } = await db
    .from("contact_submissions")
    .select("id, name, email, phone, message, status, locale, created_at")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);
  return (data ?? []) as ContactSubmission[];
}

export async function updateContact(id: string, status: ContactStatus) {
  const db = adminServerClient();
  const { error } = await db.from("contact_submissions").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true as const };
}

export async function removeContact(id: string) {
  const db = adminServerClient();
  const { error } = await db.from("contact_submissions").delete().eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true as const };
}
