import { createClient, SupabaseClient, Session } from "@supabase/supabase-js";
import type { GridOSState } from "@/lib/grid-data";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

export const isCloudConfigured = Boolean(url && anonKey);

export function getSupabase(): SupabaseClient | null {
  if (!isCloudConfigured) return null;
  if (!client) {
    client = createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }
  return client;
}

export async function getSession(): Promise<Session | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session;
}

export async function sendMagicLink(email: string): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return "La nube no está configurada todavía.";
  const { error } = await sb.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo:
        typeof window !== "undefined" ? window.location.origin : undefined,
    },
  });
  return error ? error.message : null;
}

export async function signOut(): Promise<void> {
  const sb = getSupabase();
  if (sb) await sb.auth.signOut();
}

export async function pullState(userId: string): Promise<GridOSState | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb
    .from("grid_os_state")
    .select("state")
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) return null;
  return data.state as GridOSState;
}

export async function pushState(
  userId: string,
  state: GridOSState
): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return "La nube no está configurada.";
  const { error } = await sb.from("grid_os_state").upsert(
    {
      user_id: userId,
      state,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
  return error ? error.message : null;
}
