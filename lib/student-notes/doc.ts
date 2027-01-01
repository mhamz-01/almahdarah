// Pure helpers for note documents. No React, no database.

import type { NoteNode } from "@/lib/student-notes/types";

export const EMPTY_DOC: NoteNode = { type: "doc", content: [] };

export const NODE_TYPES = {
  stampedNote: "stampedNote",
  arabicBlock: "arabicBlock",
  questionBlock: "questionBlock",
} as const;

const ALLOWED_NODES = new Set<string>([
  "doc", "paragraph", "text", "heading", "bulletList", "orderedList", "listItem", "blockquote", "hardBreak", "horizontalRule",
  ...Object.values(NODE_TYPES),
]);
const ALLOWED_MARKS = new Set(["bold", "italic", "underline", "strike", "highlight"]);
const MAX_DEPTH = 24;
const MAX_ATTR_LENGTH = 500;

function hasPlainAttrs(attrs: unknown): boolean {
  if (attrs === undefined || attrs === null) return true;
  if (typeof attrs !== "object" || Array.isArray(attrs)) return false;
  return Object.values(attrs).every(
    (v) => v === null || typeof v === "number" || typeof v === "boolean" || (typeof v === "string" && v.length <= MAX_ATTR_LENGTH),
  );
}

function isValidNode(node: unknown, depth: number): node is NoteNode {
  if (typeof node !== "object" || node === null || depth > MAX_DEPTH) return false;
  const n = node as Record<string, unknown>;
  if (typeof n.type !== "string" || !ALLOWED_NODES.has(n.type) || !hasPlainAttrs(n.attrs)) return false;
  if (n.type === "text" ? typeof n.text !== "string" || !n.text : n.text !== undefined) return false;
  if (n.marks !== undefined) {
    if (!Array.isArray(n.marks)) return false;
    if (!n.marks.every((m) => ALLOWED_MARKS.has((m as { type?: string } | null)?.type ?? "") && hasPlainAttrs((m as { attrs?: unknown }).attrs))) return false;
  }
  if (n.content === undefined) return true;
  return Array.isArray(n.content) && n.content.every((child) => isValidNode(child, depth + 1));
}

/** True when the value is a document this editor can open again. */
export function isNoteDoc(value: unknown): value is NoteNode {
  return isValidNode(value, 0) && value.type === "doc";
}

function walk(node: NoteNode, visit: (n: NoteNode) => void) {
  visit(node);
  node.content?.forEach((child) => walk(child, visit));
}

export function isEmptyDoc(doc: NoteNode): boolean {
  let empty = true;
  walk(doc, (n) => {
    if (n.type === "horizontalRule" || (n.type === "text" && n.text?.trim())) empty = false;
  });
  return empty;
}

/** Seconds of every video moment in the note, in order and without repeats. */
export function videoMoments(doc: NoteNode): number[] {
  const seconds = new Set<number>();
  walk(doc, (n) => {
    if (n.type === NODE_TYPES.stampedNote && n.attrs?.unit === "video" && typeof n.attrs.value === "number") seconds.add(n.attrs.value);
  });
  return [...seconds].sort((a, b) => a - b);
}

/**
 * Same content, whatever the key order: Postgres reorders the keys of stored JSON,
 * so a plain string comparison would call identical notes different.
 */
export function sameContent(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  return [...keys].every((k) => sameContent(left[k], right[k]));
}
