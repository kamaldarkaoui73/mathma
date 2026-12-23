import { NextResponse } from "next/server";

import { checkAdmin } from "@/lib/auth/admin";
import { createSignedDocumentUrl } from "@/lib/documents/queries";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/**
 * GET /api/documents/[id]/download
 * Public, signed-URL download. Only PUBLISHED documents are served publicly
 * (admins may also preview drafts). RLS enforces the same rule at the storage
 * level; the signed URL is short-lived.
 */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });
  }

  const { id } = await context.params;

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("documents")
    .select("id, status, file_path, file_bucket")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[download] lookup failed:", error.message);
    return NextResponse.json({ ok: false, error: "action_failed" }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }

  const doc = data as { id: string; status: string; file_path: string; file_bucket: string };

  if (doc.status !== "published") {
    const admin = await checkAdmin();
    if (!admin.ok) {
      return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
    }
  }

  const signedUrl = await createSignedDocumentUrl(doc.file_bucket, doc.file_path);
  if (!signedUrl) {
    return NextResponse.json({ ok: false, error: "action_failed" }, { status: 500 });
  }

  return NextResponse.redirect(signedUrl, { status: 302, headers: { "Cache-Control": "no-store" } });
}
