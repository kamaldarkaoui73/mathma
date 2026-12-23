/**
 * Access rules for documents — pure, framework-free business logic.
 * These rules mirror the Row Level Security policies in
 * `supabase/migrations/0001_initial_schema.sql` and act as a defence-in-depth
 * layer for server components.
 */
import type { DocumentRecord } from "@/types/document";

export interface Viewer {
  userId: string | null;
  isAdmin: boolean;
}

export const ANONYMOUS_VIEWER: Viewer = { userId: null, isAdmin: false };

/**
 * Published documents are visible to everyone. Drafts are only visible to
 * administrators. Paid documents are still free in v1 (`isFree` is always true).
 */
export function canViewDocument(doc: Pick<DocumentRecord, "status">, viewer: Viewer): boolean {
  if (doc.status === "published") return true;
  return viewer.isAdmin;
}

/** Only administrators may create, edit, publish or delete content. */
export function canManageDocuments(viewer: Viewer): boolean {
  return viewer.isAdmin;
}

/** Filters a list down to what the viewer is allowed to see. */
export function filterVisibleDocuments<T extends Pick<DocumentRecord, "status">>(
  docs: T[],
  viewer: Viewer,
): T[] {
  return docs.filter((doc) => canViewDocument(doc, viewer));
}

/**
 * Reserved for the future paid-document phase. For now every document is free.
 */
export function isDocumentFree(doc: Pick<DocumentRecord, "isFree">): boolean {
  return doc.isFree;
}
