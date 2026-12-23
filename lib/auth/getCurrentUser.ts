import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string | null;
};

export const getCurrentUser = async (
  deps: { supabaseFactory?: () => Promise<any> } = {}
): Promise<CurrentUser | null> => {
  const factory = deps.supabaseFactory || createSupabaseServerClient;
  const supabase = await factory();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return null;
  }

  return {
    id: data.user.id,
    email: data.user.email ?? null,
  };
};
