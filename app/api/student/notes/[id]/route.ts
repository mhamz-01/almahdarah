import { fail, ok, withStudentNotes } from "@/lib/student-notes/api";
import { parseNoteId, validateNoteSave } from "@/lib/student-notes/validation";

type Ctx = { params: Promise<{ id: string }> };

const NOT_FOUND = "This note no longer exists";

export async function GET(_request: Request, { params }: Ctx) {
  return withStudentNotes(async ({ notes }) => {
    const id = parseNoteId((await params).id);
    const note = id && (await notes.get(id));
    return note ? ok({ note }) : fail(NOT_FOUND, 404);
  });
}

// { baseVersion, title?, doc? }. 409 with the newer note when it was saved elsewhere since baseVersion.
export async function PATCH(request: Request, { params }: Ctx) {
  return withStudentNotes(async ({ notes }) => {
    const id = parseNoteId((await params).id);
    if (!id) return fail(NOT_FOUND, 404);
    const parsed = validateNoteSave(await request.json().catch(() => null));
    if (!parsed.ok) return fail(parsed.error, 400);

    const result = await notes.save(id, parsed.value.changes, parsed.value.baseVersion);
    if (result.type === "missing") return fail(NOT_FOUND, 404);
    if (result.type === "conflict") return fail("This note was changed somewhere else", 409, { note: result.note });
    return ok({ note: result.note });
  });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  return withStudentNotes(async ({ notes }) => {
    const id = parseNoteId((await params).id);
    if (!id) return fail(NOT_FOUND, 404);
    await notes.remove(id);
    return ok();
  });
}
