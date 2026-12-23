"use client";

import { createBrowserClient } from "@supabase/ssr";

import { requireSupabasePublicConfig } from "./env";

/**
 * Browser Supabase client. Uses only the public anon key; every query is
 * constrained by Row Level Security. Never import the service-role key here.
 */
export function createClient() {
  const { url, anonKey } = requireSupabasePublicConfig();
  return createBrowserClient(url, anonKey);
}
