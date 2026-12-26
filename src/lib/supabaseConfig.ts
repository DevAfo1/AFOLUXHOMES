export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, "");
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
