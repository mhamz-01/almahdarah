import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ARABIC_LETTERS, ARABIC_SIGNS, arabicForKey } from "@/lib/student-notes/arabic-keys";
import { formatShortcut } from "@/lib/student-notes/shortcuts";

describe("Arabic keyboard", () => {
  const keys = [...ARABIC_LETTERS, ...ARABIC_SIGNS];
  it("has every letter once, and no two on the same key", () => {
    for (const c of "ابتثجحخدذرزسشصضطظعغفقكلمنهويءأإآةىؤئ") assert.ok(keys.some((k) => k.char === c), c);
    assert.equal(new Set(keys.map((k) => k.char)).size, keys.length);
    const latin = keys.flatMap((k) => k.latin ?? []);
    assert.equal(new Set(latin).size, latin.length);
  });
  it("types by sound, and tells capitals apart", () => {
    assert.equal([..."bsm"].map(arabicForKey).join(""), "بسم");
    assert.equal(arabicForKey("h"), "ه");
    assert.equal(arabicForKey("H"), "ح");
    assert.equal(arabicForKey("B"), "ب");
  });
  it("leaves other keys alone", () => {
    for (const k of ["Enter", "Backspace", " ", "1", "(", "ب"]) assert.equal(arabicForKey(k), null);
  });
});

describe("shortcuts", () => {
  it("are written for the student's computer", () => {
    assert.equal(formatShortcut("Mod-Alt-1", false), "Ctrl+Alt+1");
    assert.equal(formatShortcut("Mod-Alt-1", true), "⌘⌥1");
  });
});
