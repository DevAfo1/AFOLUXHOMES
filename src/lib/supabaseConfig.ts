export const supabaseUrl = (
  import.meta.env.VITE_SUPABASE_URL || "https://pktxjoyzsfsqdgcmcvkn.supabase.co"
).replace(/\/+$/, "");
export const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_K8GC_JUDV-071nGNzdqlDA_5OTYq-M8";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
