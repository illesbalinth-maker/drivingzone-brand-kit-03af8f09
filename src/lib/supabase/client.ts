import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

/** Every login, upload and RPC uses the managed, preview-aware session store. */
export const isBackendConfigured = Boolean(import.meta.env["VITE_SUPABASE_URL"] && import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]);
export function getSupabase(): SupabaseClient { return supabase; }
