// The only place that reads or writes student_note_pages. A repository is bound to
// one student when it is created, so no query can reach another student's notes.

import { EMPTY_DOC, isEmptyDoc } from "@/lib/student-notes/doc";
import { classNoteTitle, TITLE_MAX_LENGTH } from "@/lib/student-notes/format";
import type { NoteChanges, NoteKind, NoteNode, NoteRecord } from "@/lib/student-notes/types";
import type { createSupabaseAdminClient } from "@/lib/supabase-admin";

type Admin = ReturnType<typeof createSupabaseAdminClient>;

const TABLE = "student_note_pages";
const DUPLICATE = "23505";
const MISSING_TABLE = new Set(["42P01", "PGRST205"]);

interface NoteRow {
  id: number;
  kind: NoteKind;
  title: string;
  doc: NoteNode;
  class_date: string | null;
  class_subject: string | null;
  lesson_id: number | null;
  version: number;
  updated_at: string;
}

export type NoteListRow = Omit<NoteRow, "doc" | "version"> & {
  lesson: { position: number; course: { id: number; title: string } | null } | null;
};

export type SaveOutcome = { type: "saved"; note: NoteRecord } | { type: "conflict"; note: NoteRecord } | { type: "missing" };

/** The migration (0033) hasn't been run yet. */
export class NotesNotReadyError extends Error {
  constructor() {
    super("Notes aren't ready yet. Please try again later.");
  }
}

function check(error: { code?: string; message: string } | null): void {
  if (!error) return;
  if (MISSING_TABLE.has(error.code ?? "")) throw new NotesNotReadyError();
  throw new Error(error.message);
}

function toRecord(row: NoteRow): NoteRecord {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    doc: row.doc ?? EMPTY_DOC,
    version: row.version,
    updatedAt: row.updated_at,
    classDate: row.class_date,
    classSubject: row.class_subject,
    lessonId: row.lesson_id,
  };
}

export function createNoteRepository(supabase: Admin, studentId: number) {
  const COLUMNS = "id, kind, title, doc, class_date, class_subject, lesson_id, version, updated_at";
  const mine = (columns: string) => supabase.from(TABLE).select(columns).eq("student_id", studentId);

  async function find(match: Record<string, string | number>): Promise<NoteRecord | null> {
    const { data, error } = await mine(COLUMNS).match(match).maybeSingle();
    check(error);
    return data ? toRecord(data as unknown as NoteRow) : null;
  }

  async function insert(values: Record<string, unknown>) {
    return supabase.from(TABLE).insert({ ...values, student_id: studentId }).select(COLUMNS).single();
  }

  /** Two tabs may open the same note at once: whoever is second gets the first one's note. */
  async function findOrCreate(match: Record<string, string | number>, values: Record<string, unknown>): Promise<NoteRecord> {
    const existing = await find(match);
    if (existing) return existing;
    const { data, error } = await insert({ ...match, ...values });
    if (error?.code === DUPLICATE) {
      const winner = await find(match);
      if (winner) return winner;
    }
    check(error);
    return toRecord(data as unknown as NoteRow);
  }

  return {
    get: (id: number) => find({ id }),

    /** Every note, newest first. Lesson notes that were opened but never written in are left out. */
    async list(): Promise<NoteListRow[]> {
      const { data, error } = await mine(
        "id, kind, title, class_date, class_subject, lesson_id, updated_at, lesson:course_lessons(position, course:courses(id, title))",
      )
        .or("kind.neq.lesson,is_empty.eq.false")
        .order("updated_at", { ascending: false });
      check(error);
      return (data as unknown as NoteListRow[] | null) ?? [];
    },

    async createFree(): Promise<NoteRecord> {
      const { data, error } = await insert({ kind: "free" });
      check(error);
      return toRecord(data as unknown as NoteRow);
    },

    openClass: (classDate: string, subject: string) =>
      findOrCreate({ kind: "class", class_date: classDate }, { class_subject: subject, title: classNoteTitle(subject, classDate) }),

    openLesson: (lessonId: number, lessonTitle: string) =>
      findOrCreate({ kind: "lesson", lesson_id: lessonId }, { title: lessonTitle.slice(0, TITLE_MAX_LENGTH) }),

    async classDates(): Promise<string[]> {
      const { data, error } = await mine("class_date").eq("kind", "class").order("class_date", { ascending: true });
      check(error);
      return ((data as unknown as { class_date: string }[] | null) ?? []).map((r) => r.class_date);
    },

    async classNotesOn(dates: string[]): Promise<NoteRecord[]> {
      if (!dates.length) return [];
      const { data, error } = await mine(COLUMNS).eq("kind", "class").in("class_date", dates).order("class_date", { ascending: true });
      check(error);
      return ((data as unknown as NoteRow[] | null) ?? []).map(toRecord);
    },

    /** Which of these lessons the student has written notes for. */
    async writtenLessonIds(lessonIds: number[]): Promise<number[]> {
      if (!lessonIds.length) return [];
      const { data, error } = await mine("lesson_id").eq("kind", "lesson").eq("is_empty", false).in("lesson_id", lessonIds);
      check(error);
      return ((data as unknown as { lesson_id: number }[] | null) ?? []).map((r) => r.lesson_id);
    },

    /** Saves only if nobody else saved since `baseVersion`; otherwise hands back the newer note. */
    async save(id: number, changes: NoteChanges, baseVersion: number): Promise<SaveOutcome> {
      const { data, error } = await supabase
        .from(TABLE)
        .update({
          ...changes,
          ...(changes.doc ? { is_empty: isEmptyDoc(changes.doc) } : {}),
          version: baseVersion + 1,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .eq("student_id", studentId)
        .eq("version", baseVersion)
        .select(COLUMNS)
        .maybeSingle();
      check(error);
      if (data) return { type: "saved", note: toRecord(data as unknown as NoteRow) };
      const current = await find({ id });
      return current ? { type: "conflict", note: current } : { type: "missing" };
    },

    async remove(id: number): Promise<void> {
      const { error } = await supabase.from(TABLE).delete().eq("id", id).eq("student_id", studentId);
      check(error);
    },
  };
}

export type NoteRepository = ReturnType<typeof createNoteRepository>;
