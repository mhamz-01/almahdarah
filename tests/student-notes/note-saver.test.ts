import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { SaveResult } from "@/lib/student-notes/client";
import type { Draft, DraftStore } from "@/lib/student-notes/drafts";
import { NoteSaver, type SaverState } from "@/lib/student-notes/note-saver";
import type { NoteChanges, NoteNode, NoteRecord } from "@/lib/student-notes/types";

const doc = (text: string): NoteNode => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] });
const note = (over: Partial<NoteRecord> = {}): NoteRecord => ({
  id: 7, kind: "free", title: "T", doc: doc("start"), version: 1, updatedAt: "2026-12-31T10:00:00Z",
  classDate: null, classSubject: null, lessonId: null, ...over,
});
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** A saver talking to a pretend server that follows the same version rule as the real one. */
function setup({ server = note(), opened, draft = null }: { server?: NoteRecord; opened?: NoteRecord; draft?: Draft | null } = {}) {
  const box = { server, draft, calls: [] as { changes: NoteChanges; base: number; keepalive: boolean }[], states: [] as SaverState[], replaced: [] as NoteRecord[], announced: [] as NoteRecord[] };
  const control = { before: null as null | (() => Promise<unknown>), after: null as null | (() => void) };
  const drafts: DraftStore = {
    read: () => box.draft,
    write: (_id, d) => void (box.draft = structuredClone(d)),
    clear: () => void (box.draft = null),
  };
  const saver = new NoteSaver(opened ?? server, {
    drafts,
    delayMs: 5,
    onState: (s) => box.states.push(s),
    onReplace: (n) => box.replaced.push(n),
    announce: (n) => box.announced.push(n),
    save: async (_id, changes, base, keepalive = false): Promise<SaveResult> => {
      box.calls.push({ changes, base, keepalive });
      await control.before?.();
      if (base !== box.server.version) return { type: "conflict", note: box.server };
      box.server = { ...box.server, ...changes, version: base + 1 };
      control.after?.();
      return { type: "saved", note: box.server };
    },
  });
  return { box, control, saver, last: () => box.states.at(-1)! };
}

describe("NoteSaver", () => {
  it("sends one save for a burst of typing and clears the browser copy", async () => {
    const { box, saver, last } = setup();
    saver.change({ doc: doc("a") });
    saver.change({ doc: doc("ab") });
    assert.deepEqual(box.draft?.changes.doc, doc("ab"));
    await wait(30);
    assert.equal(box.calls.length, 1);
    assert.deepEqual(box.server.doc, doc("ab"));
    assert.equal(last().status, "saved");
    assert.equal(box.draft, null);
    assert.equal(box.announced.length, 1);
  });

  it("keeps typing done during a save and sends it next", async () => {
    const { box, control, saver } = setup();
    control.before = () => wait(15);
    saver.change({ doc: doc("one") });
    await wait(10);
    saver.change({ doc: doc("one two") });
    assert.equal(box.calls.length, 1);
    await wait(80);
    assert.deepEqual(box.calls.map((c) => c.base), [1, 2]);
    assert.deepEqual(box.server.doc, doc("one two"));
  });

  it("keeps the text in the browser while offline", async () => {
    const { box, control, saver, last } = setup();
    control.before = () => Promise.reject(new Error("offline"));
    saver.change({ title: "New", doc: doc("offline text") });
    await wait(30);
    assert.equal(last().status, "retrying");
    assert.deepEqual(box.draft, { baseVersion: 1, changes: { title: "New", doc: doc("offline text") } });
    control.before = null;
    saver.flush();
    await wait(10);
    assert.deepEqual(box.server.doc, doc("offline text"));
    assert.equal(box.draft, null);
    saver.close();
  });

  it("does not raise a conflict when only the server's answer was lost", async () => {
    const { box, control, saver, last } = setup();
    control.after = () => { throw new Error("connection dropped"); };
    saver.change({ doc: doc("landed") });
    await wait(30);
    assert.equal(last().status, "retrying");
    control.after = null;
    saver.flush();
    await wait(10);
    assert.equal(last().status, "saved");
    assert.equal(box.server.version, 2);
    saver.close();
  });

  it("asks which copy to keep, and keeps mine", async () => {
    const { box, saver, last } = setup({ server: note({ version: 4, doc: doc("phone") }), opened: note({ version: 3 }) });
    saver.change({ doc: doc("laptop") });
    await wait(30);
    assert.equal(last().status, "conflict");
    assert.deepEqual(box.server.doc, doc("phone"));
    saver.change({ doc: doc("laptop more") });
    await wait(20);
    assert.equal(box.calls.length, 1, "nothing is sent until the student chooses");
    saver.resolve("mine");
    await wait(20);
    assert.deepEqual(box.server.doc, doc("laptop more"));
    assert.equal(last().status, "saved");
  });

  it("or keeps theirs", async () => {
    const { box, saver, last } = setup({ server: note({ version: 4, doc: doc("phone") }), opened: note({ version: 3 }) });
    saver.change({ doc: doc("laptop") });
    await wait(30);
    saver.resolve("theirs");
    assert.deepEqual(box.replaced.at(-1)?.doc, doc("phone"));
    assert.equal(box.draft, null);
    assert.equal(last().status, "saved");
    assert.deepEqual(box.server.doc, doc("phone"));
  });

  it("restores writing that never reached the server", async () => {
    const { box, saver } = setup({ draft: { baseVersion: 1, changes: { doc: doc("from last time") } } });
    assert.deepEqual(saver.restore().doc, doc("from last time"));
    await wait(20);
    assert.deepEqual(box.server.doc, doc("from last time"));
  });

  it("asks when the restored writing is based on an older copy", () => {
    const { saver, last } = setup({ server: note({ version: 5 }), draft: { baseVersion: 2, changes: { doc: doc("old draft") } } });
    assert.deepEqual(saver.restore().doc, doc("old draft"));
    assert.equal(last().status, "conflict");
  });

  it("drops a leftover draft the server already has", () => {
    const { box, saver } = setup({ server: note({ version: 5 }), draft: { baseVersion: 4, changes: { doc: doc("start") } } });
    assert.equal(saver.restore().version, 5);
    assert.equal(box.draft, null);
    assert.equal(box.states.length, 0);
  });

  it("follows another tab only when nothing is unsaved here", async () => {
    const { box, saver } = setup();
    saver.receive(note({ version: 2, doc: doc("other tab") }));
    assert.equal(box.replaced.length, 1);
    saver.receive(note({ version: 2 }));
    assert.equal(box.replaced.length, 1, "same version is ignored");
    saver.change({ doc: doc("mine") });
    saver.receive(note({ version: 3 }));
    assert.equal(box.replaced.length, 1, "unsaved writing is never replaced");
    saver.close();
  });

  it("sends what is left when the page closes, including typing during a save", async () => {
    const { box, control, saver } = setup();
    control.before = () => wait(10);
    saver.change({ doc: doc("a") });
    await wait(8);
    saver.change({ doc: doc("last words") });
    await saver.close();
    assert.deepEqual(box.server.doc, doc("last words"));
    assert.equal(box.announced.length, 2, "both saves were announced before close() finished");
    assert.equal(box.calls.at(-1)?.keepalive, true);
  });
});
