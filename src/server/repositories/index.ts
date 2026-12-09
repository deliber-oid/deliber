import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { createMemoryRepository } from "@/server/repositories/memory";
import { createSupabaseRepository } from "@/server/repositories/supabase";
import type { DeliberationRepository } from "@/server/repositories/types";

export function getRepository(): DeliberationRepository {
  if (isSupabaseConfigured()) return createSupabaseRepository();
  return createMemoryRepository();
}

export { isSupabaseConfigured };
