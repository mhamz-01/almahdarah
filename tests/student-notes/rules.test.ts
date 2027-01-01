import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isEmptyDoc, isNoteDoc, sameContent, videoMoments } from "@/lib/student-notes/doc";
import { classNoteTitle, editedLabel, formatVideoTime } from "@/lib/student-notes/format";
import { studyHref } from "@/lib/student-notes/links";
import { DOC_MAX_CHARS, validateNoteSave, validateNoteTarget } from "@/lib/student-notes/validation";
import { parseZoomLink } from "@/lib/zoom-link";

const text = (t: string, marks?: { type: string }[]) => ({ type: "text", text: t, ...(marks ? { marks } : {}) });
const doc = (...content: unknown[]) => ({ type: "doc", content });

describe("note documents", () => {
  it("accepts everything the editor makes", () => {
    assert.ok(isNoteDoc(doc(
      { type: "heading", attrs: { level: 2, dir: null }, content: [text("Title", [{ type: "bold" }, { type: "highlight" }])] },
      { type: "stampedNote", attrs: { unit: "video", value: 760, label: "12:40" }, content: [text("Muttaqin")] },
      { type: "arabicBlock", attrs: { source: "Al-Baqarah 2:1" }, content: [text("الم")] },
      { type: "questionBlock", content: [text("Why?")] },
      { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph" }] }] },
    )));
  });

  it("refuses anything else", () => {
    for (const bad of [
      null, "x", [], { type: "paragraph" }, doc({ type: "image", attrs: { src: "x" } }), doc({ type: "text", text: "" }),
      doc({ type: "paragraph", content: [text("x", [{ type: "link" }])] }), doc({ type: "paragraph", attrs: { a: { b: 1 } } }),
      doc({ type: "arabicBlock", attrs: { source: "x".repeat(501) } }),
    ]) assert.equal(isNoteDoc(bad), false, JSON.stringify(bad));
    let deep: unknown = { type: "paragraph" };
    for (let i = 0; i < 30; i++) deep = { type: "blockquote", content: [deep] };
    assert.equal(isNoteDoc(doc(deep)), false);
  });

  it("knows an empty note", () => {
    assert.ok(isEmptyDoc(doc({ type: "paragraph" }, { type: "paragraph", content: [text("  ")] }) as never));
    assert.ok(!isEmptyDoc(doc({ type: "paragraph", content: [text("a")] }) as never));
  });

  it("lists video moments in order, once each, without clock times", () => {
    const line = (unit: string, value: number) => ({ type: "stampedNote", attrs: { unit, value, label: "" } });
    assert.deepEqual(videoMoments(doc(line("video", 90), line("clock", 5), line("video", 10), line("video", 90)) as never), [10, 90]);
  });

  it("compares content whatever the key order", () => {
    assert.ok(sameContent({ a: 1, b: [{ c: null }] }, { b: [{ c: null }], a: 1 }));
    assert.ok(!sameContent({ a: 1 }, { a: 1, b: 2 }));
    assert.ok(!sameContent([1, 2], [2, 1]));
  });
});

describe("what the browser may send", () => {
  it("checks saves", () => {
    assert.deepEqual(validateNoteSave({ baseVersion: 2, title: " Hi " }), { ok: true, value: { baseVersion: 2, changes: { title: "Hi" } } });
    for (const bad of [null, {}, { baseVersion: 1 }, { baseVersion: "1", title: "x" }, { baseVersion: 1, title: "x".repeat(161) }, { baseVersion: 1, doc: {} }])
      assert.equal(validateNoteSave(bad).ok, false);
    assert.equal(validateNoteSave({ baseVersion: 1, doc: doc({ type: "paragraph", content: [text("x".repeat(DOC_MAX_CHARS))] }) }).ok, false);
  });

  it("checks what to open", () => {
    assert.ok(validateNoteTarget({ kind: "class" }).ok);
    assert.ok(validateNoteTarget({ kind: "lesson", lessonId: 3 }).ok);
    for (const bad of [null, {}, { kind: "lesson" }, { kind: "lesson", lessonId: "3" }, { kind: "x" }]) assert.equal(validateNoteTarget(bad).ok, false);
  });
});

describe("Zoom links", () => {
  it("accepts real Zoom addresses", () => {
    for (const url of ["https://zoom.us/j/123?pwd=abc", "https://us02web.zoom.us/j/8412345", "https://school.zoom.com/my/teacher"])
      assert.deepEqual(parseZoomLink(` ${url} `), { ok: true, value: url });
    for (const none of ["", "  ", null, undefined]) assert.deepEqual(parseZoomLink(none), { ok: true, value: null });
  });
  it("refuses everything else", () => {
    for (const bad of [
      "http://zoom.us/j/1", "https://zoom.us.evil.com/j/1", "https://evilzoom.us/j/1", "https://zoom.us@evil.com/j/1",
      "javascript:alert(1)//zoom.us", "zoom.us/j/1", "https://zoom.us/", "https://user:pw@zoom.us/j/1", 5, `https://zoom.us/${"a".repeat(600)}`,
    ]) assert.equal(parseZoomLink(bad).ok, false, String(bad));
  });
});

describe("labels", () => {
  it("writes times, titles and links", () => {
    assert.equal(formatVideoTime(760.9), "12:40");
    assert.equal(formatVideoTime(3725), "1:02:05");
    assert.equal(classNoteTitle("Quranic Tafseer", "2026-12-31"), "Quranic Tafseer, 31 Dec");
    assert.ok(classNoteTitle("x".repeat(400), "2026-12-31").length <= 160);
    assert.equal(editedLabel("2026-12-31T01:00:00Z", "2026-12-31"), "Today");
    assert.equal(editedLabel("2026-12-31T01:00:00Z", "2027-01-01"), "Yesterday");
    assert.equal(editedLabel("2026-12-20T01:00:00Z", "2027-01-01"), "20 Dec 2026");
    assert.equal(studyHref(3, 4), "/student/courses/3/study?lesson=4");
    assert.equal(studyHref(3, 4, 12.7), "/student/courses/3/study?lesson=4&t=12");
  });
});
