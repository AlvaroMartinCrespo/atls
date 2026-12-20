import "server-only";

import { getAdminDb } from "@/lib/firebase/admin";
import type { Post } from "./types";

const POSTS_COLLECTION = "posts";

function toIsoDate(value: unknown): string | null {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return (value.toDate() as Date).toISOString();
  }

  return null;
}

function toStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function toPost(id: string, data: Record<string, unknown>): Post | null {
  if (
    typeof data.slug !== "string" ||
    typeof data.title !== "string" ||
    typeof data.excerpt !== "string"
  ) {
    return null;
  }

  const credit =
    typeof data.imageCredit === "object" && data.imageCredit !== null
      ? (data.imageCredit as { name?: unknown; url?: unknown })
      : null;

  return {
    id,
    slug: data.slug,
    title: data.title,
    excerpt: data.excerpt,
    contentHtml:
      typeof data.contentHtml === "string" ? data.contentHtml : "",
    tags: toStringArray(data.tags),
    topic: typeof data.topic === "string" ? data.topic : "",
    imageUrl: typeof data.imageUrl === "string" ? data.imageUrl : null,
    imageAlt: typeof data.imageAlt === "string" ? data.imageAlt : null,
    imageCredit:
      credit &&
      typeof credit.name === "string" &&
      typeof credit.url === "string"
        ? { name: credit.name, url: credit.url }
        : null,
    published: data.published === true,
    date: toIsoDate(data.date) ?? new Date(0).toISOString(),
    updatedAt: toIsoDate(data.updatedAt),
  };
}

/**
 * Devuelve todos los posts publicados ordenados por fecha descendente.
 * Si Firebase Admin no está configurado (o falla la consulta) devuelve `[]`
 * para no romper el build ni las rutas SEO.
 */
export async function getAllPosts(): Promise<Post[]> {
  const db = getAdminDb();
  if (!db) {
    return [];
  }

  try {
    const snapshot = await db
      .collection(POSTS_COLLECTION)
      .where("published", "==", true)
      .orderBy("date", "desc")
      .get();

    return snapshot.docs
      .map((doc) => toPost(doc.id, doc.data() as Record<string, unknown>))
      .filter((post): post is Post => post !== null);
  } catch (error) {
    console.error("[db/posts] Error al cargar los posts:", error);
    return [];
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const db = getAdminDb();
  if (!db) {
    return null;
  }

  try {
    const snapshot = await db
      .collection(POSTS_COLLECTION)
      .where("slug", "==", slug)
      .where("published", "==", true)
      .limit(1)
      .get();

    const doc = snapshot.docs[0];
    if (!doc) {
      return null;
    }

    return toPost(doc.id, doc.data() as Record<string, unknown>);
  } catch (error) {
    console.error("[db/posts] Error al cargar el post:", error);
    return null;
  }
}

/** Posts relacionados por solapamiento de tags (enlazado interno). */
export async function getRelatedPosts(
  post: Post,
  limit = 3,
): Promise<Post[]> {
  const candidates = await getAllPosts();

  return candidates
    .filter((candidate) => candidate.id !== post.id)
    .map((candidate) => ({
      candidate,
      score: candidate.tags.filter((tag) => post.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.candidate);
}
