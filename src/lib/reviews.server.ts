/**
 * Server-only helpers for visitor submitted reviews.
 *
 * Every read and write goes through the service role client: the
 * `review_submissions` table has no anon/authenticated policies, so pending
 * content can never leak to the public site.
 */
import { PAGE_SIZE, reviewStatusSchema } from "./submission-validation";
import { getRequestHeader } from "@tanstack/react-start/server";

import { adminServerClient } from "./supabase/clients.server";

export const REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export interface PublicReview {
  id: string;
  name: string;
  age: string;
  text: string;
  rating: number;
  show_on_home: boolean;
  created_at: string;
}

export interface ReviewSubmission extends PublicReview {
  status: ReviewStatus;
  locale: string;
}

export interface SubmitInput {
  name: string;
  age: string;
  text: string;
  rating: number;
  locale: string;
  /** Honeypot — must stay empty. */
  website: string;
}

const RATE_LIMIT_MINUTES = 3;

function clean(value: unknown, max: number): string {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function validateSubmission(input: SubmitInput) {
  if (clean(input.website, 20).length > 0) throw new Error("Hibás beküldés.");

  const name = clean(input.name, 80);
  const age = clean(input.age, 60);
  const text = String(input.text ?? "").trim().slice(0, 1000);
  const rating = Number(input.rating);
  const locale = input.locale === "ro" ? "ro" : "hu";

  if (name.length < 2) throw new Error("Kérjük, add meg a neved.");
  if (text.length < 10) throw new Error("A vélemény túl rövid.");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error("Válassz csillagot.");

  return { name, age, text, rating, locale };
}

/** Coarse, non-reversible identifier of the submitter (IP + user agent). */
export async function submitterHash(): Promise<string> {
  const ip =
    getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim() ||
    getRequestHeader("cf-connecting-ip") ||
    "unknown";
  const ua = getRequestHeader("user-agent") ?? "";
  const bytes = new TextEncoder().encode(`${ip}|${ua}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function insertSubmission(input: SubmitInput) {
  const clean_ = validateSubmission(input);
  const db = adminServerClient();
  const hash = await submitterHash();

  const since = new Date(Date.now() - RATE_LIMIT_MINUTES * 60_000).toISOString();
  const { count, error: limitError } = await db
    .from("review_submissions")
    .select("id", { count: "exact", head: true })
    .eq("submitter_hash", hash)
    .gte("created_at", since);

  if (limitError) throw new Error("A beküldés ellenőrzése nem sikerült. Próbáld újra.");
  if ((count ?? 0) > 0) {
    throw new Error("Nemrég már küldtél be véleményt. Kérjük, próbáld újra pár perc múlva.");
  }

  const { error } = await db
    .from("review_submissions")
    .insert({ ...clean_, submitter_hash: hash, status: "pending" });
  if (error) throw new Error(error.message);

  return { ok: true as const };
}

export async function listApproved(): Promise<PublicReview[]> {
  try {
    const db = adminServerClient();
    const { data, error } = await db
      .from("review_submissions")
      .select("id, name, age, text, rating, show_on_home, created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(60);
    if (error || !data) return [];
    return data as PublicReview[];
  } catch {
    return [];
  }
}

export async function listAll(page=0, filter="all") {
  let query = adminServerClient().from("review_submissions")
    .select("id, name, age, text, rating, show_on_home, created_at, status, locale", {count: "exact"})
    .order("created_at", {ascending:false}).order("id", {ascending:false});
  if (filter !== "all") query = query.eq("status", reviewStatusSchema.parse(filter));
  const {data,error,count} = await query.range(page*PAGE_SIZE,(page+1)*PAGE_SIZE-1);
  if (error) throw new Error(error.message);
  return {items: (data ?? []) as ReviewSubmission[], total: count ?? 0};
}

export async function updateSubmission(
  id: string,
  patch: { status?: ReviewStatus; show_on_home?: boolean },
) {
  const db = adminServerClient();
  const { error } = await db.from("review_submissions").update(patch).eq("id", id).select("id").single();
  if (error) throw new Error(error.message);
  return { ok: true as const };
}

export async function removeSubmission(id: string) {
  const db = adminServerClient();
  const { error } = await db.from("review_submissions").delete().eq("id", id).select("id").single();
  if (error) throw new Error(error.message);
  return { ok: true as const };
}

export async function editSubmission(id: string, patch: {name:string;age:string;text:string;rating:number}) {
  const {error} = await adminServerClient().from("review_submissions").update(patch).eq("id",id).select("id").single();
  if (error) throw new Error(error.message);
  return {ok: true as const};
}
