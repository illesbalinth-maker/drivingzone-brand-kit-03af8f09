import { getSupabase } from "@/lib/supabase/client";

const BUCKET = "media";

/** Uploads an image to the public media bucket and returns its public URL. */
export async function uploadMedia(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const base = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const key = `${Date.now()}-${base || "kep"}.${ext}`;

  const supabase = getSupabase();
  const { error } = await supabase.storage.from(BUCKET).upload(key, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw error;

  return supabase.storage.from(BUCKET).getPublicUrl(key).data.publicUrl;
}
