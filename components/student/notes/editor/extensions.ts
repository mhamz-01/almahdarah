// The building blocks of a note. To add a new kind of block: write its Node here,
// list it in noteExtensions, and allow its name in lib/student-notes/doc.ts.

import { mergeAttributes, Node, type Editor } from "@tiptap/core";
import Highlight from "@tiptap/extension-highlight";
import { Placeholder } from "@tiptap/extensions";
import { ReactNodeViewRenderer } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { ArabicBlockView } from "@/components/student/notes/editor/arabic-block-view";
import { SmoothTyping } from "@/components/student/notes/editor/smooth-typing";
import { NoteShortcuts } from "@/components/student/notes/editor/text-styles";
import { NODE_TYPES } from "@/lib/student-notes/doc";

/** The hint on the empty line the cursor is on. */
function hintFor(editor: Editor, node: { type: { name: string }; attrs: { level?: number } }): string {
  if (node.type.name === "heading") return node.attrs.level === 2 ? "Heading" : "Subheading";
  if (node.type.name !== "paragraph") return "";
  return editor.isEmpty ? "Write here, or press / for headings, lists and Arabic" : "Press / for options";
}

/** Backspace at the start of a special block turns it back into normal text. */
function backspaceToParagraph(editor: Editor, name: string): boolean {
  const { empty, $from } = editor.state.selection;
  if (!empty || $from.parentOffset > 0 || $from.parent.type.name !== name) return false;
  return editor.commands.setNode("paragraph");
}

/** A line with the moment it was written: a video time (clickable) or a time of day. */
const StampedNote = Node.create({
  name: NODE_TYPES.stampedNote,
  group: "block",
  content: "inline*",
  addAttributes() {
    const read = (key: string) => (el: HTMLElement) => el.getAttribute(`data-${key}`);
    return {
      unit: { default: "clock", parseHTML: read("unit"), renderHTML: (a) => ({ "data-unit": a.unit }) },
      value: { default: 0, parseHTML: (el) => Number(read("value")(el)) || 0, renderHTML: (a) => ({ "data-value": a.value }) },
      label: { default: "", parseHTML: read("label"), renderHTML: (a) => ({ "data-label": a.label }) },
    };
  },
  parseHTML() {
    return [{ tag: "div[data-stamped-note]", contentElement: "[data-line]" }];
  },
  renderHTML({ node, HTMLAttributes }) {
    const { unit, label } = node.attrs;
    const chip =
      unit === "video"
        ? ["button", { type: "button", "data-chip": "", contenteditable: "false", dir: "ltr", "aria-label": `Go to ${label} in the video` }, label]
        : ["span", { "data-chip": "", contenteditable: "false", dir: "ltr" }, label];
    return ["div", mergeAttributes(HTMLAttributes, { "data-stamped-note": "" }), chip, ["div", { "data-line": "" }, 0]];
  },
  addKeyboardShortcuts() {
    return { Backspace: () => backspaceToParagraph(this.editor, this.name) };
  },
});

/** The "Arabic box" style, for an ayah or hadith that should stand out. The source line is optional. */
const ArabicBlock = Node.create({
  name: NODE_TYPES.arabicBlock,
  group: "block",
  content: "inline*",
  addAttributes() {
    return { source: { default: "", parseHTML: (el) => el.getAttribute("data-source") ?? "", renderHTML: (a) => ({ "data-source": a.source }) } };
  },
  parseHTML() {
    return [{ tag: "div[data-arabic-block]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-arabic-block": "" }), 0];
  },
  addNodeView() {
    return ReactNodeViewRenderer(ArabicBlockView);
  },
  addKeyboardShortcuts() {
    return { Backspace: () => backspaceToParagraph(this.editor, this.name) };
  },
});

/** A question the student wants to remember to ask. Only they can see it. */
const QuestionBlock = Node.create({
  name: NODE_TYPES.questionBlock,
  group: "block",
  content: "inline*",
  parseHTML() {
    return [{ tag: "div[data-question-block]", contentElement: "[data-line]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, { "data-question-block": "" }),
      ["span", { "data-label": "", contenteditable: "false", dir: "ltr" }, "Question for my teacher"],
      ["div", { "data-line": "" }, 0],
    ];
  },
  addKeyboardShortcuts() {
    return { Backspace: () => backspaceToParagraph(this.editor, this.name) };
  },
});

export const noteExtensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    link: false,
    // It would add an empty line, and so save the note, just by clicking into it.
    trailingNode: false,
  }),
  NoteShortcuts,
  SmoothTyping,
  Highlight,
  Placeholder.configure({ placeholder: ({ editor, node }) => hintFor(editor, node) }),
  StampedNote,
  ArabicBlock,
  QuestionBlock,
];
