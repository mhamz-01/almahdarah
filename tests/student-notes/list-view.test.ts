import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { filterAndSortNotes, nextSort, type NoteFilter, type NoteSort } from "@/lib/student-notes/list-view";
import type { NoteKind, NoteSummary } from "@/lib/student-notes/types";

const note = (id: number, kind: NoteKind, title: string, course: string, updatedAt: string): NoteSummary => ({
  id, kind, title, course, updatedAt, editedLabel: "", href: "", recordingHref: null,
});
const notes = [
  note(1, "lesson", "Part 10", "Quranic Tafseer", "2026-12-01T00:00:00Z"),
  note(2, "lesson", "Part 2", "Quranic Tafseer", "2026-12-03T00:00:00Z"),
  note(3, "free", "معاني الكلمات", "", "2026-12-02T00:00:00Z"),
];
const newest: NoteSort = { by: "edited", ascending: false };
const ids = (filter: NoteFilter, query: string, sort: NoteSort) => filterAndSortNotes(notes, { filter, query, sort }).map((n) => n.id);

describe("notes table", () => {
  it("shows the newest first and leaves the original list alone", () => {
    assert.deepEqual(ids("all", "", newest), [2, 3, 1]);
    assert.deepEqual(notes.map((n) => n.id), [1, 2, 3]);
  });
  it("filters by type", () => assert.deepEqual(ids("free", "", newest), [3]));
  it("searches title and course, in any order and case, and in Arabic", () => {
    assert.deepEqual(ids("all", "  TAFSEER 10 ", newest), [1]);
    assert.deepEqual(ids("all", "الكلمات", newest), [3]);
    assert.deepEqual(ids("free", "tafseer", newest), []);
  });
  it("sorts names with numbers in counting order", () => assert.deepEqual(ids("lesson", "", { by: "name", ascending: true }), [2, 1]));
  it("turns the order around on a second press", () => {
    assert.deepEqual(nextSort(newest, "edited"), { by: "edited", ascending: true });
    assert.deepEqual(nextSort(newest, "name"), { by: "name", ascending: true });
    assert.deepEqual(nextSort({ by: "name", ascending: true }, "edited"), newest);
  });
});
