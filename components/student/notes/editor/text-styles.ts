// What a line can be, in one list: the dropdown, the keyboard shortcuts and the typed
// shortcuts ("# " and so on) all come from here.

import { Extension, textblockTypeInputRule, type Editor } from "@tiptap/core";
import { NODE_TYPES } from "@/lib/student-notes/doc";

export interface TextStyle {
  id: string;
  label: string;
  /** Used in the toolbar on a phone. */
  short: string;
  shortcut: string;
  /** Typed at the start of a line, followed by a space. */
  typed?: string;
  /** How the name looks in the dropdown. */
  preview: string;
  isActive: (e: Editor) => boolean;
  apply: (e: Editor) => boolean;
}

export const PLAIN_TEXT: TextStyle = {
  id: "text",
  label: "Text",
  short: "Text",
  shortcut: "Mod-Alt-0",
  preview: "text-[15px]",
  isActive: () => true,
  apply: (e) => e.chain().focus().clearNodes().run(),
};

export const TEXT_STYLES: TextStyle[] = [
  PLAIN_TEXT,
  {
    id: "heading",
    label: "Heading",
    short: "H1",
    shortcut: "Mod-Alt-1",
    typed: "#",
    preview: "text-[19px] font-semibold tracking-[-0.01em]",
    isActive: (e) => e.isActive("heading", { level: 2 }),
    apply: (e) => e.chain().focus().clearNodes().setHeading({ level: 2 }).run(),
  },
  {
    id: "subheading",
    label: "Subheading",
    short: "H2",
    shortcut: "Mod-Alt-2",
    typed: "##",
    preview: "text-[16px] font-semibold",
    isActive: (e) => e.isActive("heading", { level: 3 }),
    apply: (e) => e.chain().focus().clearNodes().setHeading({ level: 3 }).run(),
  },
  {
    id: "quote",
    label: "Quote",
    short: "Quote",
    shortcut: "Mod-Alt-3",
    typed: ">",
    preview: "border-l-[3px] border-border-strong pl-2.5 text-[15px]",
    isActive: (e) => e.isActive("blockquote"),
    apply: (e) => e.chain().focus().clearNodes().setBlockquote().run(),
  },
  {
    id: "arabic-box",
    label: "Arabic box",
    short: "Box",
    shortcut: "Mod-Alt-6",
    preview: "rounded-md bg-surface-2 px-2 py-0.5 text-[15px]",
    isActive: (e) => e.isActive(NODE_TYPES.arabicBlock),
    apply: (e) => e.chain().focus().clearNodes().setNode(NODE_TYPES.arabicBlock).run(),
  },
];

/** Switches Arabic writing on and off (see use-arabic-keyboard.ts). */
export const ARABIC_SHORTCUT = "Mod-Alt-4";
export const QUESTION_SHORTCUT = "Mod-Alt-5";

export const toggleQuestion = (e: Editor) => e.chain().focus().toggleNode(NODE_TYPES.questionBlock, "paragraph").run();

export const currentStyle = (e: Editor): TextStyle => TEXT_STYLES.find((s) => s !== PLAIN_TEXT && s.isActive(e)) ?? PLAIN_TEXT;

/** Pressing the shortcut of the style a line already has turns it back into text. */
const toggleStyle = (e: Editor, style: TextStyle) => (currentStyle(e) === style ? PLAIN_TEXT : style).apply(e);

export const NoteShortcuts = Extension.create({
  name: "noteShortcuts",
  // Before Tiptap's own heading shortcuts, which count from level 2.
  priority: 1000,
  addKeyboardShortcuts() {
    const { editor } = this;
    return {
      ...Object.fromEntries(TEXT_STYLES.map((s) => [s.shortcut, () => toggleStyle(editor, s)])),
      [QUESTION_SHORTCUT]: () => toggleQuestion(editor),
    };
  },
  addInputRules() {
    const type = this.editor.schema.nodes.heading;
    return [
      textblockTypeInputRule({ find: /^#\s$/, type, getAttributes: { level: 2 } }),
      textblockTypeInputRule({ find: /^#{2,3}\s$/, type, getAttributes: { level: 3 } }),
    ];
  },
});
